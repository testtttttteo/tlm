// =====================================================================
//  RED — conexión directa entre celulares con PeerJS (WebRTC).
//  El anfitrión crea la sala con un código de 4 letras; los demás se
//  conectan a ese código. No hace falta servidor propio.
//  (Misma pieza que Oro y Acero, adaptada a LOLA.)
// =====================================================================

const PREFIJO = 'treeline-tlm-';   // salas propias: no se cruzan con las de LOLASAVE
const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';

function opcionesPeer() {
  // Permite usar un servidor PeerJS propio con ?peerhost=...&peerport=...&peerpath=...
  const q = new URLSearchParams(location.search);
  const o = { debug: 1 };
  if (q.get('peerhost')) {
    o.host = q.get('peerhost');
    o.port = +(q.get('peerport') || 443);
    o.path = q.get('peerpath') || '/';
    o.secure = q.get('peersecure') ? q.get('peersecure') === '1' : o.port === 443;
  }
  return o;
}

function codigoAleatorio() {
  let c = '';
  for (let i = 0; i < 4; i++) c += LETRAS[Math.floor(Math.random() * LETRAS.length)];
  return c;
}

function traducirError(err) {
  const t = err && err.type;
  if (t === 'peer-unavailable') return 'No existe una sala con ese código.';
  if (t === 'network' || t === 'server-error' || t === 'socket-error') return 'No se pudo conectar al servidor de salas. Revisa tu internet.';
  if (t === 'browser-incompatible') return 'Este navegador no soporta el modo online.';
  return 'Error de conexión' + (t ? ` (${t})` : '');
}

function peerDisponible() {
  return typeof window.Peer === 'function';
}

class HostSession {
  constructor(handlers) {
    this.h = handlers; // { onJoin(peerId, name) -> error|null, onMessage(peerId, msg), onLeave(peerId), onError(text) }
    this.conns = new Map();
    this.peer = null;
    this.code = null;
  }

  open(intentos = 4) {
    return new Promise((resolve, reject) => {
      if (!peerDisponible()) { reject(new Error('No se pudo cargar el modo online. Revisa tu internet y recarga.')); return; }
      const code = codigoAleatorio();
      const peer = new window.Peer(PREFIJO + code, opcionesPeer());
      let abierto = false;
      peer.on('open', () => { abierto = true; this.peer = peer; this.code = code; resolve(code); });
      peer.on('error', (err) => {
        if (!abierto) {
          peer.destroy();
          if (err.type === 'unavailable-id' && intentos > 0) this.open(intentos - 1).then(resolve, reject);
          else reject(new Error(traducirError(err)));
        } else if (err.type !== 'peer-unavailable') {
          this.h.onError?.(traducirError(err));
        }
      });
      peer.on('disconnected', () => { if (!peer.destroyed) peer.reconnect(); });
      peer.on('connection', (conn) => this.accept(conn));
    });
  }

  // Si un jugador deja de mandar señales por 8 s, se considera desconectado.
  startWatchdog() {
    this.lastSeen = new Map();
    this.watch = setInterval(() => {
      const now = Date.now();
      for (const [id, c] of this.conns) {
        if (now - (this.lastSeen.get(id) || now) > 8000) {
          this.conns.delete(id);
          try { c.close(); } catch (e) { /* ignorar */ }
          this.h.onLeave(id);
        }
      }
    }, 2000);
  }

  accept(conn) {
    if (!this.watch) this.startWatchdog();
    conn.on('data', (msg) => {
      if (!msg || typeof msg !== 'object') return;
      this.lastSeen.set(conn.peer, Date.now());
      if (msg.t === 'ping') return;
      if (msg.t === 'hello') {
        const err = this.h.onJoin(conn.peer, String(msg.name || ''));
        if (err) { conn.send({ t: 'deny', reason: err }); setTimeout(() => conn.close(), 300); return; }
        this.conns.set(conn.peer, conn);
        conn.send({ t: 'welcome', id: conn.peer, code: this.code, tok: true });   // V18.4: `tok` = este anfitrión entiende el mensaje {t:'tok'} (token de cuenta por partida)
        this.h.onWelcome?.(conn.peer);
        return;
      }
      if (this.conns.has(conn.peer)) this.h.onMessage(conn.peer, msg);
    });
    const salir = () => {
      if (this.conns.get(conn.peer) === conn) {
        this.conns.delete(conn.peer);
        this.h.onLeave(conn.peer);
      }
    };
    conn.on('close', salir);
    conn.on('error', salir);
  }

  sendTo(peerId, msg) {
    const c = this.conns.get(peerId);
    if (c && c.open) { try { c.send(msg); } catch (e) { /* ignorar */ } }
  }

  broadcast(msg) {
    for (const c of this.conns.values()) if (c.open) { try { c.send(msg); } catch (e) { /* ignorar */ } }
  }

  close() {
    clearInterval(this.watch);
    for (const c of this.conns.values()) c.close();
    this.conns.clear();
    this.peer?.destroy();
  }
}

class ClientSession {
  constructor(handlers) {
    this.h = handlers; // { onMessage(msg), onClose(text) }
    this.peer = null;
    this.conn = null;
    this.id = null;
    this.cerrado = false;
  }

  connect(code, name) {
    return new Promise((resolve, reject) => {
      if (!peerDisponible()) { reject(new Error('No se pudo cargar el modo online. Revisa tu internet y recarga.')); return; }
      const peer = new window.Peer(undefined, opcionesPeer());
      this.peer = peer;
      let listo = false;
      const fallo = (txt) => {
        if (!listo) { listo = true; this.cerrado = true; peer.destroy(); reject(new Error(txt)); }
        else this.terminar(txt);
      };
      const timeout = setTimeout(() => fallo('La conexión tardó demasiado. Revisa el código e inténtalo de nuevo.'), 15000);
      peer.on('error', (err) => fallo(traducirError(err)));
      peer.on('open', () => {
        const conn = peer.connect(PREFIJO + code.toUpperCase(), { reliable: true, serialization: 'json' });
        this.conn = conn;
        conn.on('open', () => conn.send({ t: 'hello', name }));
        conn.on('data', (msg) => {
          if (!msg || typeof msg !== 'object') return;
          this.lastRecv = Date.now();
          if (msg.t === 'welcome') {
            clearTimeout(timeout); listo = true; this.id = msg.id;
            // Latido: avisa al anfitrión que seguimos aquí y detecta si él se fue
            this.beat = setInterval(() => {
              this.send({ t: 'ping' });
              if (Date.now() - this.lastRecv > 8000) this.terminar('Se perdió la conexión con el anfitrión.');
            }, 1000);
            resolve(msg);
            return;
          }
          if (msg.t === 'deny') { clearTimeout(timeout); fallo(msg.reason || 'No se pudo entrar a la sala.'); return; }
          this.h.onMessage(msg);
        });
        conn.on('close', () => { clearTimeout(timeout); fallo('Se perdió la conexión con el anfitrión.'); });
      });
    });
  }

  send(msg) {
    if (this.conn && this.conn.open) { try { this.conn.send(msg); } catch (e) { /* ignorar */ } }
  }

  terminar(txt) {
    if (this.cerrado) return;
    this.cerrado = true;
    clearInterval(this.beat);
    this.peer?.destroy();
    this.h.onClose?.(txt);
  }

  close() {
    this.cerrado = true;
    clearInterval(this.beat);
    this.peer?.destroy();
  }
}
