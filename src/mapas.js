// =====================================================================
//  LOLA — MAPAS DE LA ARENA (Seba 13-11)
//  El Claro (el de siempre) y el Volcán: 20% más amplio, con rocas que
//  frenan todo, lava que no se cruza caminando, círculos al noroeste y
//  sureste y un jefe neutral al centro que da un bufo al equipo.
// =====================================================================

const VC = CONFIG.VOLCAN;
const vcEsp = (a) => [-a[0], -a[1], ...a.slice(2)];
const MAPA_CLARO = { radio: CONFIG.RADIO_ARENA, arboles: CONFIG.ARBOLES, puntos: CONFIG.OBJETIVOS.puntos };
const VC_ARBOLES = VC.arboles.flatMap(a => [a, vcEsp(a)]);
const VC_ROCAS = VC.rocas.flatMap(r => [r, vcEsp(r)]);
const VC_LAVA = VC.lava.flatMap(l => [l, [-l[0], -l[1], -l[2], -l[3], l[4]]]);
const NOMBRE_MAPA = { claro: 'Claro', volcan: 'Volcán', cumbre: 'Cumbre', santuario: 'Santuario', fortaleza: 'Fortaleza' };
let MAPA_ACTUAL = null, ROCAS_MAPA = [], LAVA_MAPA = [];

// El mapa activo cambia el radio de la arena, los árboles, los círculos, las rocas y la lava (simulación, bots y dibujo)
function usarMapa(m) {
  MAPA_ACTUAL = m === 'volcan' || m === 'cumbre' || m === 'santuario' || m === 'fortaleza' ? m : null;
  const v = MAPA_ACTUAL === 'volcan', cu = MAPA_ACTUAL === 'cumbre', sa = MAPA_ACTUAL === 'santuario', fo = MAPA_ACTUAL === 'fortaleza';   // Seba (13-12): Santuario
  CONFIG.RADIO_ARENA = v ? VC.radio : cu ? CONFIG.CUMBRE.radio : sa ? CONFIG.SANTUARIO.radio : fo ? CONFIG.ASEDIO.radio : MAPA_CLARO.radio;
  CONFIG.ARBOLES = v ? VC_ARBOLES : cu ? [] : sa ? CONFIG.SANTUARIO.arboles : fo ? AS_ARBOLES : MAPA_CLARO.arboles;   // Cumbre (Seba 05-12): sin árboles; la neblina hace de escondite
  CONFIG.OBJETIVOS.puntos = v ? VC.puntos : cu || sa || fo ? [] : MAPA_CLARO.puntos;
  ROCAS_MAPA = v ? VC_ROCAS : cu ? (CM_PASO_ABIERTO = false, cmRocas(false)) : sa ? SA_ROCAS : fo ? AS_ROCAS : [];
  LAVA_MAPA = v ? VC_LAVA : [];
}

// ¿El segmento a→b toca una roca del mapa? Devuelve el primer punto de choque o null
function vcCruzaRoca(ax, ay, bx, by) {
  let mejor = null, tm = 2;
  const dx = bx - ax, dy = by - ay, A = dx * dx + dy * dy;
  for (const [cx, cy, r] of ROCAS_MAPA) {
    const fx = ax - cx, fy = ay - cy, C = fx * fx + fy * fy - r * r;
    if (C <= 0) { if (0 < tm) { tm = 0; mejor = { x: ax, y: ay }; } continue; }   // ya está dentro
    if (A < 1e-9) continue;
    const B = 2 * (fx * dx + fy * dy), D = B * B - 4 * A * C;
    if (D < 0) continue;
    const t = (-B - Math.sqrt(D)) / (2 * A);
    if (t >= 0 && t <= 1 && t < tm) { tm = t; mejor = { x: ax + dx * t, y: ay + dy * t }; }
  }
  return mejor;
}
// Saca un cuerpo de las rocas y de la lava hacia el borde más cercano
function vcEmpujar(e, rad) {
  for (const [cx, cy, r] of ROCAS_MAPA) {
    const dx = e.x - cx, dy = e.y - cy, d = Math.hypot(dx, dy), R = r + rad;
    if (d >= R) continue;
    if (d > 0.01) { e.x = cx + dx / d * R; e.y = cy + dy / d * R; } else e.x = cx + R;
  }
  for (const [x1, y1, x2, y2, r] of LAVA_MAPA) {
    const sx = x2 - x1, sy = y2 - y1, L = sx * sx + sy * sy;
    const t = L ? Math.max(0, Math.min(1, ((e.x - x1) * sx + (e.y - y1) * sy) / L)) : 0;
    const px = x1 + sx * t, py = y1 + sy * t, dx = e.x - px, dy = e.y - py, d = Math.hypot(dx, dy), R = r + rad;
    if (d >= R) continue;
    if (d > 0.01) { e.x = px + dx / d * R; e.y = py + dy / d * R; } else { e.x = px - sy / Math.sqrt(L || 1) * R; e.y = py + sx / Math.sqrt(L || 1) * R; }
  }
}

// Las rocas del mapa se suman a las del muro de Aldor: frenan cuerpos, golpes cuerpo a cuerpo, rebotes, dashes y proyectiles
// (con las mismas excepciones). La lava solo frena cuerpos: los mismos casos que ya no chocan con rocas (jetpack, saltos,
// la vuelta de la estocada de Vatrius) tampoco chocan con la lava; los parpadeos y teletransportes caen al borde más cercano.
{
  const P = Game.prototype, cruza = P.cruzaRoca, chocar = P.chocarRocas, frena = P.frenaMuroAldor;
  P.cruzaRoca = function (ax, ay, bx, by) { return cruza.call(this, ax, ay, bx, by) || (ROCAS_MAPA.length ? vcCruzaRoca(ax, ay, bx, by) : null); };
  P.chocarRocas = function (e, rad) { chocar.call(this, e, rad); if (ROCAS_MAPA.length || LAVA_MAPA.length) { vcEmpujar(e, rad); this.clampWall(e); } };
  P.frenaMuroAldor = function (pr, bx, by) {
    const r = frena.call(this, pr, bx, by);
    if (r || !ROCAS_MAPA.length) return r;
    if (!pr.basico) {   // Seba (13-11): todos los básicos a distancia se frenan en las rocas; el resto, como el muro de Aldor
      if (pr.deUlti && pr.spr !== 'brasa') return null;
      if (PASA_MURO_ALDOR.has(pr.spr)) return null;   // (las rocas del Volcán mantienen su regla: la magia pasa)
    }
    return vcCruzaRoca(pr.x, pr.y, bx, by);
  };
}

Object.assign(Game.prototype, {
  // ---------------------------------------------------------------- jefe del centro
  iniciarVolcan() {
    this.vc = this.mapa === 'volcan' ? { t: VC.jefe.primera, avisado: false, jefe: null, agro: null, bufo: { A: 0, B: 0 } } : null;
  },
  updateVolcan(dt) {
    const V = this.vc;
    if (!V) return;
    const J = VC.jefe;
    // Bendición del volcán: +5 de vida por segundo a todo el equipo mientras dure
    for (const p of this.players.values()) if (p.alive && this.vcBufo(p)) this.heal(p, J.bufo.cura * dt);
    if (!V.jefe || !V.jefe.alive) {
      V.jefe = null;
      V.t -= dt;
      if (!V.avisado && V.t <= J.aviso) { V.avisado = true; this.emit({ k: 'anuncio', s: `EL JEFE DEL VOLCÁN APARECE EN ${J.aviso} S`, chico: true }); }
      if (V.t <= 0) {
        V.avisado = false; V.agro = null;
        V.jefe = { id: this.nextId++, kind: 'jefeVolcan', esUnidad: true, mapaU: true, alive: true, owner: 'N', neutral: true, x: J.x, y: J.y,
          hp: J.vida, maxHp: J.vida, radioU: J.radio, facing: Math.PI / 2, fx: {}, kbx: 0, kby: 0, t: 0, dur: 0, cd: 0, carga: 0, elite: 1, tipo: 'jefe' };
        this.units.push(V.jefe);
        this.emit({ k: 'anuncio', s: '¡EL JEFE DEL VOLCÁN HA APARECIDO!' });
      }
      return;
    }
    const u = V.jefe;
    this.tickEfectos(u, dt);
    if (!u.alive) return;
    u.cd -= dt;
    // Golpe de lava: se prepara (u.carga, se ve en el dibujo) y golpea en área delante suyo
    if (u.carga > 0) {
      u.carga -= dt;
      if (u.carga <= 0) {
        u.carga = 0;
        const gx = u.x + Math.cos(u.facing) * 30, gy = u.y + Math.sin(u.facing) * 30;
        this.emit({ k: 'boom', x: gx | 0, y: gy | 0, r: J.area });
        this.emit({ k: 'golpeLava', x: gx | 0, y: gy | 0, r: J.area });
        for (const q of this.players.values()) if (q.alive && Math.hypot(q.x - gx, q.y - gy) <= J.area + CONFIG.RADIO_JUGADOR) this.damage(q, J.dano, u, { tipo: 'fis' });
        for (const q of this.units) if (q.alive && q.esUnidad && !q.mapaU && q.kind !== 'muro' && !(UNIDADES[q.kind]?.invulnerable) && Math.hypot(q.x - gx, q.y - gy) <= J.area + 10) this.damage(q, J.dano, u, { tipo: 'fis' });
      }
      return;
    }
    if (V.agro && (!V.agro.alive || Math.hypot(V.agro.x - J.x, V.agro.y - J.y) > J.correa)) V.agro = null;
    const quieto = u.fx.aturdido || u.fx.encantado;
    const vel = quieto ? 0 : J.vel * (u.fx.slow ? u.fx.slow.mult : 1);
    let vx = 0, vy = 0;
    const obj = V.agro;
    if (obj) {
      const d = dist(obj, u), alcance = J.alcance + CONFIG.RADIO_JUGADOR + J.radio;
      u.facing = Math.atan2(obj.y - u.y, obj.x - u.x);
      if (d > alcance - 4) { vx = (obj.x - u.x) / d * vel; vy = (obj.y - u.y) / d * vel; }
      else if (u.cd <= 0 && !quieto) { u.cd = J.cada; u.carga = J.carga; }   // levanta los puños
    } else {
      const d = Math.hypot(J.x - u.x, J.y - u.y);   // vuelve a su lugar y se cura
      if (d > 6) { const v = J.vel * 1.4; vx = (J.x - u.x) / d * v; vy = (J.y - u.y) / d * v; u.facing = Math.atan2(vy, vx); }
      if (u.hp < u.maxHp) u.hp = Math.min(u.maxHp, u.hp + u.maxHp * J.regen * dt);
    }
    u.x += vx * dt; u.y += vy * dt;
    vcEmpujar(u, J.radio);
  },
  // Al recibir daño de un héroe (o de su invocación), el jefe se le tira encima
  vcAgro(target, atacante) {
    if (this.vc && target === this.vc.jefe && atacante && !atacante.esUnidad && (!this.vc.agro || !this.vc.agro.alive)) this.vc.agro = atacante;
  },
  vcBufo(p) { return !!(this.vc && p && !p.esUnidad && this.vc.bufo[this.teamOf(p.id)] > this.combatTime); },
  vcMuere(u, killer) {
    const V = this.vc;
    if (!V || u !== V.jefe) return;
    V.t = VC.jefe.reaparece; V.agro = null;
    this.emit({ k: 'boom', x: u.x | 0, y: u.y | 0, r: 50 });
    const eq = killer ? this.teamOf(killer.esUnidad ? killer.owner : killer.id) : null;
    if (eq !== 'A' && eq !== 'B') return;
    const B = VC.jefe.bufo;
    V.bufo[eq] = this.combatTime + B.t;
    this.emit({ k: 'anuncio', s: `¡${eq === 'A' ? 'AZUL' : 'ROJO'} DERROTA AL JEFE! +${B.cura} VIDA/S Y +${Math.round(B.dano * 100)}% DAÑO` });
    for (const q of this.players.values()) {
      if (!q.alive || this.teamOf(q.id) !== eq) continue;
      this.emit({ k: 'ring', x: q.x | 0, y: q.y | 0, r: 34, c: 'magia' });
      this.emit({ k: 'txt', x: q.x | 0, y: q.y | 0, s: 'BENDICIÓN DEL VOLCÁN', id: q.id });
    }
  },
  vcSnap() {
    const V = this.vc;
    if (!V) return null;
    const bf = (eq) => Math.max(0, Math.ceil(V.bufo[eq] - this.combatTime));
    return { t: V.jefe ? 0 : Math.ceil(V.t), bf: [bf('A'), bf('B')] };
  },
});
