// =====================================================================
//  CONTROLES — joystick táctil + botones con skill shots, y teclado/mouse en PC.
//  Celular: tocar un botón = apuntado automático; arrastrarlo = apuntar a mano
//           (se suelta para lanzar), como en Brawl Stars.
//  PC: WASD/flechas mover, mouse apunta, clic izquierdo o Espacio/J atacar,
//      1/2/3 (o K/L/I, Q/E/R) lanzan hacia el mouse.
// =====================================================================

// Teclas de PC (Seba 22-12): la que elige el jugador manda; las otras siguen sirviendo mientras no las use para otra cosa
const TECLAS_OTRAS = { arriba: ['w', 'arrowup'], abajo: ['s', 'arrowdown'], izq: ['a', 'arrowleft'], der: ['d', 'arrowright'], atacar: [' ', 'j'], h0: ['1', 'k', 'q'], h1: ['2', 'l', 'e'], h2: ['3', 'i', 'r'], h3: ['4', 'o'], cancelar: ['x', 'escape'] };
function accionTecla(k) {
  const T = AJUSTES.teclas;
  for (const a in T) if (T[a] === k) return a;
  for (const a in TECLAS_OTRAS) if (TECLAS_OTRAS[a].includes(k)) return a;
  return null;
}
const teclaPropia = (k) => Object.values(AJUSTES.teclas).includes(k);
function nombreTecla(k) { return { ' ': 'Espacio', arrowup: '↑', arrowdown: '↓', arrowleft: '←', arrowright: '→', enter: 'Enter', tab: 'Tab', backspace: 'Borrar' }[k] || k.toUpperCase(); }
const ARRASTRE_MIN = 14;      // px para que un toque cuente como apuntado manual
const ARRASTRE_MAX = 70;      // px de arrastre = alcance máximo (con sensibilidad 100%)
const AJUSTES = { musica: 70, efectos: 70, sens: 100, lado: 'der', botones: 100, estado: 1, lanzar: 0, teclas: { arriba: 'w', abajo: 's', izq: 'a', der: 'd', atacar: ' ', h0: '1', h1: '2', h2: '3', h3: '4', cancelar: 'x' } };   // Seba (22-12): los cambia el panel de ajustes (ajustes.js)

class Controls {
  constructor(zone, joyBase, joyKnob, btnAtk, btnsHab) {
    this.state = { mx: 0, my: 0, atk: false, s: [0, 0, 0, 0], a: null, sa: [null, null, null, null], sd: [null, null, null, null], d: 0, da: null, cx: 0 };
    this.joy = { id: null, ox: 0, oy: 0, mx: 0, my: 0 };
    this.keys = new Set();
    this.atkTouch = false;
    this.atkAim = null;          // ángulo apuntado arrastrando el botón de ataque
    this.mouseAtk = false;
    this.mouse = null;           // posición del mouse en pantalla
    this.usaMouse = false;
    this.sostiene = null;        // PC, «Al soltar»: tecla de la habilidad que se está apuntando
    this.apuntando = null;       // { slot, a, frac } mientras se arrastra un botón (para dibujar la guía)
    this.aimFn = null;           // (x, y de pantalla) -> { a, d } en el mundo; lo define main
    this.enabled = false;
    this.base = joyBase; this.knob = joyKnob;
    const RADIO = 56;

    // Evita el zoom del navegador (doble toque y pellizco) al spamear botones en iPhone/Android.
    // Los pointer events siguen llegando aunque se cancele el touchstart.
    const sinZoom = (el) => el.addEventListener('touchstart', (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false });
    sinZoom(zone);
    if (!window.__lolaSinZoom) {
      window.__lolaSinZoom = true;
      for (const ev of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(ev, (e) => e.preventDefault(), { passive: false });
      document.addEventListener('dblclick', (e) => e.preventDefault(), { passive: false });
      let ultimoToque = 0;
      document.addEventListener('touchend', (e) => {
        const ahora = Date.now();
        const enJuego = e.target.closest && e.target.closest('#hud, #zone, canvas');
        if (enJuego && ahora - ultimoToque < 350 && e.cancelable) e.preventDefault();
        ultimoToque = ahora;
      }, { passive: false });
      document.addEventListener('touchmove', (e) => { if (e.touches.length > 1 && e.cancelable) e.preventDefault(); }, { passive: false });
    }

    zone.addEventListener('pointerdown', (e) => {
      if (!this.enabled) return;
      if (e.target.closest('button')) return;
      if (e.pointerType === 'mouse') {          // en PC el clic ataca hacia el mouse
        if (e.button === 2) this.sueltaApunte();   // clic derecho: arrepentirse
        if (e.button === 0) { this.usaMouse = true; const am = this.apunteMouse(); this.disparar(am ? am.a : null, am ? am.d : null); }
        e.preventDefault();
        return;
      }
      if (this.joy.id !== null) return;
      // Seba (30-10): el joystick solo nace en la mitad izquierda de la pantalla (la derecha es de los botones)
      if (AJUSTES.lado === 'izq' ? e.clientX < window.innerWidth / 2 : e.clientX > window.innerWidth / 2) { e.preventDefault(); return; }
      // Seba (06-12): tampoco en el 30% de arriba (lejos del borde donde se abre el centro de notificaciones)
      if (e.clientY < window.innerHeight * 0.3) { e.preventDefault(); return; }
      this.joy.id = e.pointerId;
      this.joy.ox = e.clientX; this.joy.oy = e.clientY;
      this.joy.mx = this.joy.my = 0;
      this.base.style.left = e.clientX + 'px';
      this.base.style.top = e.clientY + 'px';
      this.knob.style.transform = 'translate(-50%,-50%)';
      this.base.classList.add('on');
      try { zone.setPointerCapture(e.pointerId); } catch (err) { /* sin captura */ }
      e.preventDefault();
    });
    zone.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'mouse') { this.mouse = { x: e.clientX, y: e.clientY }; this.usaMouse = true; }
      if (e.pointerId !== this.joy.id) return;
      let dx = e.clientX - this.joy.ox, dy = e.clientY - this.joy.oy;
      const d = Math.hypot(dx, dy);
      if (d > RADIO) { dx = dx / d * RADIO; dy = dy / d * RADIO; }
      this.joy.mx = dx / RADIO; this.joy.my = dy / RADIO;
      // Seba (30-10): el joystick solo da la dirección — fuera de la zona muerta siempre corres al 100% (antes era gradual hasta 56 px y al atacar el dedo se iba al centro y caías a 60-70%)
      const lj = Math.hypot(this.joy.mx, this.joy.my);
      if (lj < 0.15) this.joy.mx = this.joy.my = 0; else { this.joy.mx /= lj; this.joy.my /= lj; }
      this.knob.style.transform = `translate(calc(-50% + ${Math.round(dx)}px), calc(-50% + ${Math.round(dy)}px))`;
      e.preventDefault();
    });
    window.addEventListener('pointerup', (e) => { if (e.pointerType === 'mouse' && e.button === 0) this.mouseAtk = false; });
    const soltar = (e) => {
      if (e.pointerId !== this.joy.id) return;
      this.joy.id = null; this.joy.mx = this.joy.my = 0;
      this.base.classList.remove('on');
    };
    zone.addEventListener('pointerup', soltar);
    zone.addEventListener('pointercancel', soltar);
    zone.addEventListener('contextmenu', (e) => e.preventDefault());

    // Botón con arrastre para apuntar (celular). alSoltar(apunte) con apunte = null (automático) o { a, frac }
    // Seba (29-10): botón para cancelar el apuntado, arriba del ataque. Aparece al arrastrar; soltar el dedo encima cancela.
    const btnCancel = document.getElementById('b-cancel');
    const sobreCancel = (e) => { if (!btnCancel) return false; const r = btnCancel.getBoundingClientRect(); const m = 4; return e.clientX >= r.left - m && e.clientX <= r.right + m && e.clientY >= r.top - m && e.clientY <= r.bottom + m; };
    // Seba (05-11): mientras canalizas, la X queda visible y tocarla cancela la canalización
    if (btnCancel) {
      sinZoom(btnCancel);
      btnCancel.addEventListener('pointerdown', (e) => { if (!btnCancel.classList.contains('canal')) return; e.preventDefault(); e.stopPropagation(); this.cancelarCanal(); });
    }
    const arrastrable = (btn, { alApretar, alMover, alSoltar }) => {
      let id = null, ox = 0, oy = 0, apunte = null, salio = false;   // salio: ya se arrastró fuera del centro
      sinZoom(btn);
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault(); e.stopPropagation();
        if (e.pointerType === 'mouse') { alSoltar && alSoltar(null, true); return; }   // con mouse, clic = lanzar ya
        id = e.pointerId; ox = e.clientX; oy = e.clientY; apunte = null; salio = false;
        try { btn.setPointerCapture(e.pointerId); } catch (err) { /* sin captura */ }
        btn.classList.add('press');
        if (btnCancel && btn !== btnCancel) btnCancel.classList.add('on');
        alApretar && alApretar();
      });
      btn.addEventListener('pointermove', (e) => {
        if (e.pointerId !== id) return;
        const dx = e.clientX - ox, dy = e.clientY - oy, d = Math.hypot(dx, dy);
        // Seba (28-10): arrastrar y volver con el dedo al centro = cancelar
        const s = AJUSTES.sens / 100, min = ARRASTRE_MIN / Math.sqrt(s);
        if (d >= min) salio = true;
        apunte = d >= min ? { a: Math.atan2(dy, dx), frac: Math.min(1, d / (ARRASTRE_MAX / s)) } : salio ? 'cancelar' : null;
        const enCancel = sobreCancel(e);
        if (enCancel) apunte = 'cancelar';
        if (btnCancel) btnCancel.classList.toggle('hot', enCancel);
        btn.classList.toggle('cancela', apunte === 'cancelar');
        alMover && alMover(apunte === 'cancelar' ? 'cancelar' : apunte);
        e.preventDefault();
      });
      const fin = (cancelar) => (e) => {
        if (e.pointerId !== id) return;
        id = null;
        btn.classList.remove('press', 'cancela');
        if (btnCancel) btnCancel.classList.remove('on', 'hot');
        alSoltar && alSoltar(cancelar || sobreCancel(e) ? 'cancelar' : apunte, false);
      };
      btn.addEventListener('pointerup', fin(false));
      btn.addEventListener('pointercancel', fin(true));
      btn.addEventListener('contextmenu', (e) => e.preventDefault());
    };

    // Ataque (como Brawl Stars): el disparo sale al soltar. Tocar = apuntado automático; arrastrar = apuntas tú.
    arrastrable(btnAtk, {
      alApretar: () => { this.apuntando = { slot: -1, a: null, frac: 0 }; },
      alMover: (ap) => { this.apuntando = ap === 'cancelar' ? null : ap ? { slot: -1, a: ap.a, frac: ap.frac } : { slot: -1, a: null, frac: 0 }; },
      alSoltar: (ap, mouse) => {
        this.apuntando = null;
        if (ap === 'cancelar') return;
        if (mouse) { const am = this.apunteMouse(); this.disparar(am ? am.a : null, am ? am.d : null); return; }
        this.disparar(ap ? ap.a : null, ap ? -ap.frac : null);
      },
    });
    // Habilidades: se lanzan al soltar (tocar = automático, arrastrar = a mano)
    btnsHab.forEach((b, i) => arrastrable(b, {
      alMover: (ap) => { this.apuntando = ap === 'cancelar' ? null : ap ? { slot: i, a: ap.a, frac: ap.frac } : { slot: i, a: null, frac: 0 }; },
      alApretar: () => { this.apuntando = { slot: i, a: null, frac: 0 }; },
      alSoltar: (ap, mouse) => {
        this.apuntando = null;
        if (ap === 'cancelar') return;
        if (mouse) { this.lanzar(i, this.apunteMouse()); return; }
        this.lanzar(i, ap ? { a: ap.a, frac: ap.frac } : null);
      },
    }));

    window.addEventListener('keydown', (e) => {
      if (!this.enabled || e.target.tagName === 'INPUT' || e.shiftKey) return;
      const k = e.key.toLowerCase();
      this.keys.add(k);
      if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();
      if (e.repeat) return;
      const ac = accionTecla(k);
      if (ac === 'cancelar') { if (this.sostiene) this.sueltaApunte(); else this.cancelarCanal(); }   // Seba (05-11): cancelar canalización en PC
      if (ac === 'atacar') { const am = this.apunteMouse(); this.disparar(am ? am.a : null, am ? am.d : null); }
      if (ac && ac[0] === 'h') {
        const i = +ac[1];   // Seba (27-12): «Al soltar» muestra el alcance mientras se mantiene la tecla; las que se vuelven a apretar salen al instante
        if (AJUSTES.lanzar && this.apunteMouse() && !btnsHab[i].classList.contains('recast')) { this.sostiene = k; this.apuntando = { slot: i, a: null, frac: 0, raton: true }; }
        else this.lanzar(i, this.apunteMouse());
      }
    });
    window.addEventListener('keyup', (e) => {
      const k = e.key.toLowerCase(); this.keys.delete(k);
      if (this.sostiene !== k) return;
      const slot = this.apuntando && this.apuntando.raton ? this.apuntando.slot : -1; this.sueltaApunte();
      if (slot >= 0 && this.enabled) this.lanzar(slot, this.apunteMouse());
    });
    window.addEventListener('blur', () => { this.sueltaApunte(); this.keys.clear(); this.atkTouch = false; this.mouseAtk = false; });
  }

  // Apunte del mouse en el mundo: { a, d } o null si no se usa mouse
  apunteMouse() {
    if (!this.usaMouse || !this.mouse || !this.aimFn) return null;
    return this.aimFn(this.mouse.x, this.mouse.y);
  }

  // Un disparo del ataque básico (gasta 1 carga en la simulación)
  // d: distancia (para bombas en parábola). d > 0 = unidades del mundo; d < 0 = fracción del alcance.
  disparar(a, d = null) {
    this.ultimoDisparo = performance.now();   // Seba (09-11): en PC, la línea de alcance de los de rango se ve 0,6 s al atacar
    this.state.da = Number.isFinite(a) ? a : null;
    this.state.dd = Number.isFinite(d) ? d : null;
    this.state.d++;
  }

  cancelarCanal() { this.state.cx++; }
  sueltaApunte() { if (this.sostiene) { this.sostiene = null; if (this.apuntando && this.apuntando.raton) this.apuntando = null; } }

  lanzar(i, ap) {
    this.state.sa[i] = ap ? ap.a : null;
    this.state.sd[i] = ap ? (ap.d !== undefined ? ap.d : -ap.frac) : null;   // d > 0: distancia en el mundo; d < 0: fracción del alcance
    this.state.s[i]++;
  }

  read() {
    const k = new Set(); for (const t of this.keys) k.add(accionTecla(t));
    const kx = (k.has('der') ? 1 : 0) - (k.has('izq') ? 1 : 0);
    const ky = (k.has('abajo') ? 1 : 0) - (k.has('arriba') ? 1 : 0);
    let mx = this.joy.mx + kx, my = this.joy.my + ky;
    const l = Math.hypot(mx, my);
    if (l > 1) { mx /= l; my /= l; }
    this.state.mx = +mx.toFixed(2);
    this.state.my = +my.toFixed(2);
    this.state.atk = false;   // los jugadores disparan de a uno (disparar); mantener ya no dispara en ráfaga
    // Dirección del ataque básico: arrastre del botón > mouse > automático
    const am = this.apunteMouse();
    this.state.a = this.atkAim !== null ? this.atkAim : am ? am.a : null;
    return this.state;
  }

  setEnabled(v) {
    this.enabled = v;
    if (!v) {
      this.joy.id = null; this.joy.mx = this.joy.my = 0;
      this.atkTouch = false; this.mouseAtk = false; this.atkAim = null; this.apuntando = null; this.sostiene = null; this.keys.clear();
      this.base.classList.remove('on');
    }
  }
}
