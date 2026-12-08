import React from 'react';

class App extends React.Component {
  state = { narrow: false, typed: '', p: 0, open: false, query: '', sel: 0, theme: 'dark', hero: null, active: 'top', termInput: '',
    term: [{ text: 'RX-OS v1.0 · mission console online. type `help`', color: '#8B91A1' }],
    playing: true, track: 0, count: 5, tele: { t: '00:00:00', alt: '0', vel: '0.00', stage: 'PRE-LAUNCH' } };
  canvasRef = React.createRef(); rocketRef = React.createRef(); nozzleRef = React.createRef(); flameRef = React.createRef();
  padRef = React.createRef(); orbitRef = React.createRef(); satRef = React.createRef(); inputRef = React.createRef();
  termRef = React.createRef(); termScroll = React.createRef(); eqRef = React.createRef(); tlFill = React.createRef();
  railFill = React.createRef(); railRocket = React.createRef(); logoRocket = React.createRef(); logoFlame = React.createRef(); brandRef = React.createRef(); trail = [];
  logoPuff(el, k) { const r = el.getBoundingClientRect(); if (Math.random() < k) this.parts.push({ x: r.left + r.width / 2 + (Math.random() - .5) * 4, y: r.top + r.height / 2 + (Math.random() - .5) * 4, vx: (Math.random() - .5) * .5, vy: (Math.random() - .5) * .5, r: 2.5, g: .22, life: 0, max: 50, a: .4 }); }
  parts = []; stars = []; sv = 0; lastSy = 0; mx = 0; my = 0; boost = 0; hist = [];
  roles = ['Voice AI Architect', 'Full Stack AI Engineer', 'Software Development Engineer', 'Real-time LLM systems'];
  sections = ['About', 'Services', 'Stack', 'Experience', 'Projects', 'Research', 'Writing'];
  allSections = ['About', 'Services', 'Stack', 'Experience', 'Education', 'Research', 'Projects', 'Writing', 'Music'];
  trackList = [{ title: '[Track title]', artist: '[Artist]', len: '3:24' }, { title: '[Track title]', artist: '[Artist]', len: '4:02' }, { title: '[Track title]', artist: '[Artist]', len: '2:58' }, { title: '[Track title]', artist: '[Artist]', len: '3:41' }];

  componentDidMount() {
    const saved = localStorage.getItem('rx-theme'); if (saved) this.applyTheme(saved);
    this.t0 = performance.now(); this.applyPalette(); this.logoT = this.t0 + 900;
    this.setupCanvas();
    let ri = 0, ci = 0, del = false;
    this.typeT = setInterval(() => {
      const w = this.roles[ri];
      if (!del) { ci++; if (ci > w.length + 14) del = true; } else { ci -= 2; if (ci <= 0) { ci = 0; del = false; ri = (ri + 1) % this.roles.length; } }
      const s = w.slice(0, Math.min(ci, w.length)); if (s !== this.state.typed) this.setState({ typed: s });
    }, 60);
    this.countT = setInterval(() => { if (this.state.count > 0) this.setState({ count: this.state.count - 1 }); }, 1000);
    this.teleT = setInterval(() => this.updateTele(), 200);
    this.onKeyGlobal = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); this.state.open ? this.closeP() : this.openP(); }
      if (e.key === 'Escape' && this.state.open) this.closeP();
    };
    this.onPointerMove = (e) => {
      const dx = e.clientX - this.mx, dy = e.clientY - this.my; this.mx = e.clientX; this.my = e.clientY;
      if ((this.props.vapourTrail ?? true) && Math.hypot(dx, dy) > 8 && Math.random() < 0.25)
        this.parts.push({ x: e.clientX, y: e.clientY, vx: -dx * 0.01, vy: -dy * 0.01 - .1, r: 3, g: .25, life: 0, max: 50, a: .12 });
    };
    this.onPointerDown = (e) => {
      if (e.target.closest && e.target.closest('input,button,a,image-slot')) return;
      this.burst(e.clientX, e.clientY, 1);
    };
    window.addEventListener('keydown', this.onKeyGlobal);
    window.addEventListener('pointermove', this.onPointerMove, { passive: true });
    window.addEventListener('pointerdown', this.onPointerDown, { passive: true });
    this.io = new IntersectionObserver((es) => es.forEach(e => { if (e.isIntersecting) { e.target.style.opacity = 1; e.target.style.transform = 'none'; e.target.style.filter = 'none'; this.io.unobserve(e.target); } }), { threshold: 0.1 });
    document.querySelectorAll('[data-reveal]').forEach(el => { el.style.opacity = 0; el.style.transform = 'translateY(28px)'; el.style.filter = 'blur(6px)'; el.style.transition = 'opacity 1.4s cubic-bezier(.16,1,.3,1), transform 1.4s cubic-bezier(.16,1,.3,1), filter 1.2s cubic-bezier(.16,1,.3,1)'; this.io.observe(el); });
    this.reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const loop = (t) => { if (!document.hidden) this.frame(t); this.raf = requestAnimationFrame(loop); };
    this.raf = requestAnimationFrame(loop);
  }
  componentWillUnmount() {
    cancelAnimationFrame(this.raf); [this.typeT, this.countT, this.teleT].forEach(clearInterval);
    window.removeEventListener('keydown', this.onKeyGlobal); window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerdown', this.onPointerDown); window.removeEventListener('resize', this.onResize);
    this.io && this.io.disconnect();
  }
  palettes = {
    Cobalt: { acc: '#2B5BD7', rgb: '43,91,215', ink: '#FFFFFF' },
    Coral: { acc: '#E2553F', rgb: '226,85,63', ink: '#FFFFFF' },
    Ember: { acc: '#C9531E', rgb: '201,83,30', ink: '#FFFFFF' },
    Saffron: { acc: '#E8890C', rgb: '232,137,12', ink: '#FFFFFF' },
    Sunshine: { acc: '#F2B705', rgb: '242,183,5', ink: '#0A1420' },
    Lavender: { acc: '#7457D9', rgb: '116,87,217', ink: '#FFFFFF' },
    Mint: { acc: '#0F9D7A', rgb: '15,157,122', ink: '#FFFFFF' },
  };
  applyPalette() {
    const name = this.props.lightAccent ?? 'Ember'; if (name === this._pal) return; this._pal = name;
    const p = this.palettes[name] || this.palettes.Cobalt; this.palRgb = p.rgb;
    let el = document.getElementById('rx-pal'); if (!el) { el = document.createElement('style'); el.id = 'rx-pal'; document.head.appendChild(el); }
    el.textContent = `:root[data-theme=light]{--acc:${p.acc};--accInk:${p.ink};--glow:rgba(${p.rgb},.18)}`;
  }
  componentDidUpdate() {
    this.applyPalette();
    if (this.state.open && !this._pOpen) setTimeout(() => this.inputRef.current && this.inputRef.current.focus(), 30);
    if (this._pTerm !== this.state.term && this.termScroll.current) this.termScroll.current.scrollTop = 1e6;
    this._pOpen = this.state.open; this._pTerm = this.state.term;
  }

  setupCanvas() {
    const c = this.canvasRef.current; if (!c) return;
    this.ctx = c.getContext('2d');
    this.onResize = () => {
      const d = Math.min(innerWidth < 820 ? 1.5 : 2, window.devicePixelRatio || 1); this.W = innerWidth; this.H = innerHeight; if ((innerWidth < 980) !== this.state.narrow) this.setState({ narrow: innerWidth < 980 });
      c.width = this.W * d; c.height = this.H * d; this.ctx.setTransform(d, 0, 0, d, 0, 0);
      const n = Math.round((this.W * this.H) / 6500 * (this.props.starDensity ?? 1));
      const tints = ['236,238,243', '236,238,243', '236,238,243', '190,210,255', '255,220,190', '210,190,255'];
      this.stars = Array.from({ length: Math.round(n * 1.6) }, () => ({ x: Math.random() * this.W, y: Math.random() * this.H * 3, z: .2 + Math.random() * .8, tw: Math.random() * 6.28, c: tints[Math.floor(Math.random() * tints.length)], big: Math.random() < .025 }));
      const nb = document.createElement('canvas'); nb.width = this.W; nb.height = this.H * 2; const g = nb.getContext('2d');
      [[.18, .2, '120,80,220', .55], [.82, .35, '40,120,230', .5], [.6, .8, '230,90,120', .35], [.25, .7, '40,170,200', .3], [.75, 1.4, '150,90,230', .45], [.2, 1.6, '230,110,60', .25]].forEach(([x, y, c, a]) => {
        const r = Math.max(this.W, this.H) * (.35 + Math.random() * .2), gr = g.createRadialGradient(x * this.W, y * this.H, 0, x * this.W, y * this.H, r);
        gr.addColorStop(0, `rgba(${c},${a * .35})`); gr.addColorStop(.5, `rgba(${c},${a * .1})`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(0, 0, nb.width, nb.height);
      });
      this.nebula = nb; this.shoots = [];
      const ms = document.createElement('canvas'); ms.width = this.W; ms.height = this.H * 3; const mg = ms.getContext('2d');
      for (let i = 0; i < 2200 * (this.W * this.H) / 1.4e6; i++) { mg.fillStyle = `rgba(220,228,255,${Math.random() * .35})`; mg.fillRect(Math.random() * ms.width, Math.random() * ms.height, .8, .8); }
      this.dust = ms;
      const ch = document.createElement('canvas'); ch.width = this.W; ch.height = this.H * 2; const cg = ch.getContext('2d');
      [[.15, .25, '255,170,140', .5], [.85, .3, '170,150,255', .45], [.55, .85, '120,190,255', .5], [.2, 1.5, '255,190,150', .4], [.8, 1.6, '160,140,240', .4]].forEach(([x, y, c, a]) => {
        const r = Math.max(this.W, this.H) * .45, gr = cg.createRadialGradient(x * this.W, y * this.H, 0, x * this.W, y * this.H, r);
        gr.addColorStop(0, `rgba(${c},${a * .35})`); gr.addColorStop(1, `rgba(${c},0)`); cg.fillStyle = gr; cg.fillRect(0, 0, ch.width, ch.height);
      });
      cg.strokeStyle = 'rgba(11,20,38,.07)'; cg.lineWidth = 1;
      const ocx = this.W * 1.05, ocy = -this.H * .15;
      for (let i = 1; i <= 7; i++) { cg.beginPath(); cg.ellipse(ocx, ocy, this.W * .22 * i, this.W * .1 * i, .35, 0, 6.283); cg.setLineDash(i % 2 ? [] : [2, 6]); cg.stroke(); }
      cg.setLineDash([]); cg.strokeStyle = 'rgba(11,20,38,.045)';
      for (let i = 0; i < 9; i++) { cg.beginPath(); cg.arc(-this.W * .3, this.H * 2.2, this.W * (.6 + i * .16), -1.3, -.2); cg.stroke(); }
      this.chart = ch;
      this.clouds = Array.from({ length: 16 }, (_, i) => ({ x: Math.random() * this.W * 1.4 - this.W * .2, y: this.H * (.35 + i * .2) + Math.random() * 80, s: .6 + Math.random() * .9, v: .05 + Math.random() * .12, z: .3 + Math.random() * .7,
        puffs: Array.from({ length: 7 }, () => ({ dx: (Math.random() - .5) * 260, dy: (Math.random() - .5) * 34, r: 50 + Math.random() * 70 })) }));
      const bright = this.stars.filter(st => st.z > .72);
      this.links = [];
      bright.forEach((a2, i) => { let best = null, bd = 1e9; bright.forEach((b2, j) => { if (j <= i) return; const d = Math.hypot(a2.x - b2.x, a2.y - b2.y); if (d < bd) { bd = d; best = b2; } }); if (best && bd < 150) this.links.push([a2, best]); });
    };
    this.onResize(); window.addEventListener('resize', this.onResize);
    const mk = (col) => { const s = document.createElement('canvas'); s.width = s.height = 64; const g = s.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, col + '1)'); gr.addColorStop(.45, col + '.5)'); gr.addColorStop(1, col + '0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return s; };
    this.spriteDark = mk('rgba(225,229,238,'); this.spriteLight = mk('rgba(255,255,255,'); this.spriteCloud = mk('rgba(255,255,255,');
  }
  burst(x, y, k) {
    this.parts.push({ ring: 1, x, y, r: 4, g: 3.2, life: 0, max: 40, a: .7 });
    for (let i = 0; i < 18 * k; i++) { const a = Math.random() * 6.28, s = 1 + Math.random() * 3 * k; this.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: 5, g: .5, life: 0, max: 70 + Math.random() * 40, a: .35 }); }
  }
  frame(t) {
    const ctx = this.ctx; if (!ctx) return;
    const W = this.W, H = this.H, rsy = window.scrollY, dv = rsy - this.lastSy; this.lastSy = rsy;
    this.ssy = this.ssy == null || this.reduced ? rsy : this.ssy + (rsy - this.ssy) * .075;
    const sy = this.ssy, sdv = sy - (this.prevSsy ?? sy); this.prevSsy = sy;
    this.sv += (sdv - this.sv) * .08;
    const light = this.state.theme === 'light';
    ctx.clearRect(0, 0, W, H);
    const ox = (this.mx - W / 2) * -.02, oy = (this.my - H / 2) * -.02;
    if (!light && this.nebula) {
      const ny = -((sy * .08) % H) + oy * .3;
      ctx.drawImage(this.nebula, ox * .3, ny); ctx.drawImage(this.nebula, ox * .3, ny + this.nebula.height);
      const dy = -((sy * .15) % (H * 2)); ctx.drawImage(this.dust, ox * .15, dy); ctx.drawImage(this.dust, ox * .15, dy + this.dust.height);
      if (Math.random() < .006 && this.shoots.length < 2) { const a = .5 + Math.random() * .5; this.shoots.push({ x: Math.random() * W, y: Math.random() * H * .5, vx: -Math.cos(a) * 14, vy: Math.sin(a) * 9, life: 0, max: 45 }); }
      this.shoots = this.shoots.filter(s => {
        s.life++; s.x += s.vx; s.y += s.vy; const k = Math.sin(Math.PI * s.life / s.max);
        const gr = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * 8, s.y - s.vy * 8); gr.addColorStop(0, `rgba(255,255,255,${.9 * k})`); gr.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.strokeStyle = gr; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * 8, s.y - s.vy * 8); ctx.stroke();
        return s.life < s.max;
      });
    }
    if (light) {
      const docMax = Math.max(1, document.documentElement.scrollHeight - H), pr = Math.min(1, sy / docMax);
      const mix = (c1, c2, k) => c1.map((v, i) => Math.round(v + (c2[i] - v) * k));
      const top = mix([176, 206, 236], [122, 148, 206], pr), mid = mix([226, 236, 246], [184, 198, 232], pr), bot = mix([252, 226, 206], [222, 206, 236], pr);
      const sg = ctx.createLinearGradient(0, 0, 0, H); sg.addColorStop(0, `rgb(${top})`); sg.addColorStop(.55, `rgb(${mid})`); sg.addColorStop(1, `rgb(${bot})`);
      ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H);
      const sunY = H * .92 + sy * .35, sunX = W * .78 + ox * .5;
      if (sunY < H + 400) {
        const su = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, Math.max(W, H) * .55);
        su.addColorStop(0, 'rgba(255,246,228,.95)'); su.addColorStop(.06, 'rgba(255,220,180,.7)'); su.addColorStop(.3, 'rgba(255,190,150,.25)'); su.addColorStop(1, 'rgba(255,190,150,0)');
        ctx.fillStyle = su; ctx.fillRect(0, 0, W, H);
      }
      if (pr > .02) for (const st of this.stars) {
        const y = ((st.y - sy * st.z * .35 + oy * st.z) % (H * 3) + H * 3) % (H * 3); if (y > H * .7) continue;
        ctx.fillStyle = `rgba(255,255,255,${Math.min(.85, pr * 1.6) * st.z * (1 - y / (H * .7)) * (.6 + .4 * Math.sin(t / 700 + st.tw))})`;
        ctx.fillRect(st.x + ox * st.z, y, st.z * 1.6, st.z * 1.6);
      }
      for (const c of this.clouds || []) {
        c.x += c.v; if (c.x > W + 300) c.x = -300;
        const cy = c.y - sy * (.4 + c.z * .5) + oy * c.z; if (cy < -200 || cy > H + 200) continue;
        ctx.globalAlpha = .5 * c.z;
        for (const p of c.puffs) { const r = p.r * c.s; ctx.drawImage(this.spriteCloud, c.x + p.dx * c.s + ox * c.z - r, cy + p.dy * c.s - r, r * 2, r * 2); }
        ctx.globalAlpha = 1;
      }
    }
    {
      const R = Math.max(W, H) * 2.2, top = H * 1.02 - sy * .55, cy2 = top + R;
      if (!light && top < H + 80 && top > -R * .05) {
        const g2 = ctx.createRadialGradient(W / 2, cy2, R * .985, W / 2, cy2, R * 1.04);
        if (light) { g2.addColorStop(0, 'rgba(255,255,255,.9)'); g2.addColorStop(.35, 'rgba(120,175,240,.35)'); g2.addColorStop(1, 'rgba(120,175,240,0)'); }
        else { g2.addColorStop(0, 'rgba(10,20,48,1)'); g2.addColorStop(.3, 'rgba(90,150,255,.35)'); g2.addColorStop(1, 'rgba(90,150,255,0)'); }
        ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(W / 2, cy2, R * 1.04, 0, 6.283); ctx.fill();
        ctx.fillStyle = light ? 'rgba(214,228,243,1)' : 'rgba(8,16,40,1)'; ctx.beginPath(); ctx.arc(W / 2, cy2, R * .985, 0, 6.283); ctx.fill();
      }
    }
    for (const s of this.stars) {
      if (light) break;
      const y = ((s.y - sy * s.z * .35 + oy * s.z) % (H * 3) + H * 3) % (H * 3); if (y > H) continue;
      const x = s.x + ox * s.z, a = (light ? .16 : .35 + .55 * (.5 + .5 * Math.sin(t / 700 + s.tw))) * s.z;
      if (!light && s.big) { const r = 2 + 2 * s.z, gl = ctx.createRadialGradient(x, y, 0, x, y, r * 4); gl.addColorStop(0, `rgba(${s.c},${a})`); gl.addColorStop(1, `rgba(${s.c},0)`); ctx.fillStyle = gl; ctx.fillRect(x - r * 4, y - r * 4, r * 8, r * 8); ctx.fillStyle = `rgba(${s.c},${a * .5})`; ctx.fillRect(x - r * 3, y - .4, r * 6, .8); ctx.fillRect(x - .4, y - r * 3, .8, r * 6); continue; }
      ctx.fillStyle = light ? `rgba(11,20,38,${s.z > .72 ? .45 : a})` : `rgba(${s.c},${a})`;
      ctx.fillRect(x, y, s.z * 1.5, s.z * 1.5);
    }
    for (const p of this.parts) p.y -= dv;
    const ignited = this.state.count <= 0;
    this.boost *= .97;
    const rk = this.rocketRef.current;
    if (rk) {
      const q = Math.max(0, sy) / H, lift = Math.pow(q, 1.7) * H * 1.6;
      this.bLift = (this.bLift || 0) + ((this.boost > .02 ? 1 : 0) * H * 1.2 - (this.bLift || 0)) * (this.boost > .02 ? .035 : .05);
      const target = ignited ? Math.min(1.25, .32 + q * 1.4 + this.boost) : 0;
      this.pw = (this.pw || 0) + (target - (this.pw || 0)) * .06; const power = this.pw;
      rk.style.transform = `translate3d(0,${-(lift + this.bLift)}px,0)`;
      if (this.flameRef.current) { this.flameRef.current.style.transform = `scaleY(${power * (.94 + Math.sin(t / 45) * .04 + Math.random() * .04)})`; }
      const nz = this.nozzleRef.current && this.nozzleRef.current.getBoundingClientRect();
      if (nz && power > 0 && nz.top < H + 80 && nz.top > -200) {
        if (Math.random() < .35 + power * .4) this.parts.push({ x: nz.left + (Math.random() - .5) * 4, y: nz.top + 26 + power * 36, vx: (Math.random() - .5) * .5, vy: .6 + power * 1.2, r: 5, g: .3 + power * .25, life: 0, max: 110, a: .16 });
      }
      const pad = this.padRef.current && this.padRef.current.getBoundingClientRect();
      if (pad && ignited && pad.top < H && pad.top > 0 && Math.random() < Math.min(.7, .12 + q * 1.2 + this.boost)) {
        const k = 1, cx = pad.left + pad.width / 2;
        for (let i = 0; i < k; i++) { const d = Math.random() < .5 ? -1 : 1; this.parts.push({ x: cx + d * Math.random() * 20, y: pad.top - 4, vx: d * (.6 + Math.random() * 1.2), vy: -.12 - Math.random() * .2, r: 12, g: .35, life: 0, max: 220, a: .1 }); }
      }
      if (!ignited) { const r = rk.getBoundingClientRect(); if (Math.random() < .12) this.parts.push({ x: r.left + r.width * (Math.random() < .5 ? .25 : .75), y: r.top + r.height * (.3 + Math.random() * .2), vx: (Math.random() - .5) * .4, vy: -.2 - Math.random() * .2, r: 3, g: .22, life: 0, max: 110, a: .18 }); }
    }
    const sat = this.satRef.current, orb = this.orbitRef.current;
    if (sat && orb) {
      const w = orb.clientWidth, h = orb.clientHeight, cfg = [[.48, .24, -12, .0006 + this.boost * .01], [.36, .4, 18, -.0004], [.48, .24, -12, .0006 + this.boost * .01]];
      for (let i = 0; i < sat.children.length; i++) {
        const [a, b, rot, sp] = cfg[i], ang = t * sp + i * 2.1, rr = rot * Math.PI / 180;
        const ex = Math.cos(ang) * w * a, ey = Math.sin(ang) * h * b;
        const x = w / 2 + ex * Math.cos(rr) - ey * Math.sin(rr), y = h / 2 + ex * Math.sin(rr) + ey * Math.cos(rr);
        const el = sat.children[i], front = Math.sin(ang) > 0;
        el.style.left = x + 'px'; el.style.top = (y - 6) + 'px'; el.style.zIndex = front ? 4 : 0; el.style.opacity = front ? 1 : .4;
        if (i === 0) {
          const tx = -Math.sin(ang) * w * a * Math.sign(sp), ty = Math.cos(ang) * h * b * Math.sign(sp);
          const vx = tx * Math.cos(rr) - ty * Math.sin(rr), vy = tx * Math.sin(rr) + ty * Math.cos(rr), m = Math.hypot(vx, vy) || 1;
          el.style.top = y + 'px'; el.style.transform = `translate(-50%,-50%) rotate(${Math.atan2(vy, vx) * 180 / Math.PI + 90}deg) scale(${front ? 1 : .75})`;
          if (front && Math.random() < .7) { const r = sat.getBoundingClientRect(); this.parts.push({ x: r.left + x - vx / m * 16, y: r.top + y - vy / m * 16, vx: -vx / m * .4, vy: -vy / m * .4, r: 2.5, g: .18, life: 0, max: 55, a: .35 }); }
        }
      }
    }
    const spr = light ? this.spriteLight : this.spriteDark;
    const cap = this.reduced ? 0 : (this.W < 820 ? 260 : 600); if (this.parts.length > cap) this.parts.splice(0, this.parts.length - cap);
    const acc = light ? (this.palRgb || '43,91,215') : '224,112,63';
    this.parts = this.parts.filter(p => {
      p.life++; if (p.life > p.max) return false;
      const k = 1 - p.life / p.max; p.r += p.g;
      if (p.ring) { ctx.strokeStyle = `rgba(${acc},${p.a * k})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.stroke(); return true; }
      p.x += p.vx; p.y += p.vy; p.vx *= .975; p.vy *= .975;
      ctx.globalAlpha = p.a * k; ctx.drawImage(spr, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2); ctx.globalAlpha = 1;
      return true;
    });
    if (this.state.p < 1) this.setState({ p: Math.min(1, 1 - Math.pow(1 - Math.min(1, (t - this.t0) / 1800), 3)) });
    const lr = this.logoRocket.current, lf = this.logoFlame.current, br = this.brandRef.current;
    if (lr && br) {
      const bw = br.clientWidth, bh = br.clientHeight, cx = (bw - 44) / 2, cy = bh / 2, rx = cx + 26, ry = bh / 2 + 6;
      const restX = cx + rx, restY = cy;
      let x = restX, y = restY + Math.sin(t / 420) * 1.5, rot = Math.sin(t / 900) * 3, fl = .5 + Math.random() * .3, flying = false;
      if (this.logoT && t >= this.logoT) {
        const e = (t - this.logoT) / 1000, D = 1.9;
        if (e < .25) { x += (Math.random() - .5) * 1.4; fl = .9 + Math.random() * .5; if (Math.random() < .6) this.logoPuff(lr, 1); }
        else if (e < .25 + D) {
          const k = (e - .25) / D, ease = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2, ang = -ease * Math.PI * 2;
          x = cx + rx * Math.cos(ang); y = cy + ry * Math.sin(ang) - Math.sin(ease * Math.PI) * 10;
          const vx = rx * Math.sin(ang), vy = -ry * Math.cos(ang); rot = Math.atan2(vy, vx) * 180 / Math.PI + 90;
          fl = 1.3 + Math.random() * .5; flying = true;
        } else if (e < .25 + D + .5) { const k = (e - .25 - D) / .5; rot = rot * k; fl = 1 - k * .5; }
        else this.logoT = null;
      }
      lr.style.transform = `translate(${x - 8}px,${y - 15}px) rotate(${rot}deg)`;
      if (lf) lf.style.transform = `scaleY(${fl})`;
      const r0 = br.getBoundingClientRect(), wx = r0.left + x, wy = r0.top + y;
      if (flying) { this.trail.push({ x: wx, y: wy, life: 0 }); this.logoPuff(lr, .5); }
      if (this.trail.length) {
        const acc2 = light ? (this.palRgb || '43,91,215') : '224,112,63';
        ctx.lineCap = 'round';
        for (let i = 1; i < this.trail.length; i++) { const a = this.trail[i - 1], b = this.trail[i], k = 1 - b.life / 70; if (k <= 0) continue; ctx.strokeStyle = `rgba(${acc2},${.55 * k})`; ctx.lineWidth = 2.2 * k; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
        this.trail.forEach(p => p.life++); this.trail = this.trail.filter(p => p.life < 70);
      }
    }
    const eq = this.eqRef.current;
    if (eq) for (let i = 0; i < eq.children.length; i++) eq.children[i].style.height = (this.state.playing ? 14 + 86 * Math.abs(Math.sin(t / (170 + i * 13) + i)) : 10) + '%';
    const max = Math.max(1, document.documentElement.scrollHeight - H), prog = Math.min(1, sy / max);
    if (this.railFill.current) this.railFill.current.style.height = prog * 100 + '%';
    if (this.railRocket.current) this.railRocket.current.style.bottom = prog * 100 + '%';
    const tl = this.tlFill.current;
    if (tl) { const r = tl.parentElement.getBoundingClientRect(); const v = Math.max(0, Math.min(1, (H * .6 - r.top) / r.height)); tl.style.height = (v * (r.height - 12)) + 'px'; }
    let act = 'top'; for (const s of this.sections) { const el = document.getElementById(s.toLowerCase()); if (el && el.getBoundingClientRect().top < H * .4) act = s.toLowerCase(); }
    if (act !== this.state.active) this.setState({ active: act });
    this.prog = prog;
  }
  updateTele() {
    const s = Math.floor((performance.now() - this.t0) / 1000), f = (n) => String(n).padStart(2, '0');
    const prog = this.prog || 0, act = this.state.active;
    this.setState({ tele: { t: `${f(Math.floor(s / 3600))}:${f(Math.floor(s / 60) % 60)}:${f(s % 60)}`, alt: Math.round(prog * 408).toLocaleString(), vel: (prog * 7.66).toFixed(2), stage: act === 'top' ? (this.state.count > 0 ? 'PRE-LAUNCH' : 'IGNITION') : act.toUpperCase() } });
  }
  scrollToId(id) { const el = document.getElementById(id); if (el) window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - 80, behavior: 'smooth' }); }
  openP() { this.setState({ open: true, query: '', sel: 0 }); }
  closeP() { this.setState({ open: false }); }
  applyTheme(th) { document.documentElement.dataset.theme = th; this.setState({ theme: th }); }
  toggleTheme(x, y) {
    const th = this.state.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('rx-theme', th);
    const de = document.documentElement; de.style.setProperty('--tx', (x ?? innerWidth - 120) + 'px'); de.style.setProperty('--ty', (y ?? 40) + 'px');
    if (document.startViewTransition) document.startViewTransition(() => this.applyTheme(th)); else this.applyTheme(th);
  }
  launch() {
    this.setState({ count: 0 }); this.boost = 1;
    const r = this.nozzleRef.current && this.nozzleRef.current.getBoundingClientRect();
    if (r) this.burst(r.left, r.top + 20, 1.4); else this.burst(innerWidth / 2, innerHeight / 2, 1.4);
  }
  runCmd(raw) {
    const cmd = raw.trim().toLowerCase(), C = { o: '#E6E8EE', m: '#8B91A1', a: '#FF6A2B', g: '#4ADE9A' };
    let out = [];
    const L = (text, color) => out.push({ text, color: color || C.o });
    if (cmd === 'clear') { this.setState({ term: [], termInput: '' }); return; }
    if (cmd === 'help') { L('commands:', C.m); L('  whoami    mission   stack   patents'); L('  launch    theme     goto <section>   clear'); }
    else if (cmd === 'whoami') { L('Romit Kumar Pal', C.a); L('Software Development Engineer & Full Stack AI Engineer.'); L('Building real-time voice AI & LLM-powered systems.', C.m); }
    else if (cmd === 'mission') { L('MISSION RX-01', C.a); L('objective: make machines that listen, reason and speak in real time.'); }
    else if (cmd === 'stack') { this.stackData().forEach(g => L(`${g.title.padEnd(12)} ${g.items.join(' · ')}`)); }
    else if (cmd === 'patents') { L('2 patents filed · 1 Springer publication', C.a); L('details → see Stage 05 / Research', C.m); }
    else if (cmd === 'launch') { L('T-0 · ignition sequence start', C.a); L('liftoff. go for orbit.', C.g); setTimeout(() => { window.scrollTo({ top: 0, behavior: 'smooth' }); setTimeout(() => this.launch(), 500); }, 300); }
    else if (cmd === 'theme') { this.toggleTheme(); L('switched theme.', C.g); }
    else if (cmd.startsWith('goto ')) { const id = cmd.slice(5); if (this.sections.map(s => s.toLowerCase()).includes(id) || id === 'contact') { L(`setting course for ${id}…`, C.g); setTimeout(() => this.scrollToId(id), 300); } else L(`unknown section: ${id}`, C.a); }
    else if (cmd) L(`command not found: ${cmd} — try help`, C.a);
    this.setState({ term: [...this.state.term, { text: '➜ ~ ' + raw, color: C.m }, ...out], termInput: '' });
  }
  stackData() {
    return [
      { title: 'VOICE', items: ['STT', 'TTS', 'VAD', 'WebRTC', 'Streaming'] },
      { title: 'AI / LLM', items: ['LLMs', 'RAG', 'Agents', 'Tool calling', 'Evals'] },
      { title: 'BACKEND', items: ['Python', 'FastAPI', 'Node.js', 'WebSockets', 'SQL'] },
      { title: 'FRONTEND', items: ['TypeScript', 'React', 'Next.js', 'Tailwind'] },
      { title: 'INFRA', items: ['Docker', 'AWS', 'CI/CD', 'Redis'] },
    ];
  }
  renderVals() {
    const S = this.state, hero = S.hero ?? this.props.heroVariant ?? '1b', light = S.theme === 'light';
    const cmds = this.allSections.map(l => ({ label: l, kind: 'SECTION', run: () => this.scrollToId(l.toLowerCase().replace(' ', '-')) }))
      .concat([{ label: 'Contact', kind: 'SECTION', run: () => this.scrollToId('contact') },
        { label: light ? 'Switch to dark mode' : 'Switch to light mode', kind: 'ACTION', run: () => this.toggleTheme() },
        { label: 'Launch rocket', kind: 'ACTION', run: () => { window.scrollTo({ top: 0, behavior: 'smooth' }); setTimeout(() => this.launch(), 500); } },
        { label: 'Switch hero layout', kind: 'ACTION', run: () => this.setState({ hero: hero === '1a' ? '1b' : '1a' }) },
        { label: 'Download resume', kind: 'ACTION', run: () => {} }]);
    const q = S.query.toLowerCase(), filtered = cmds.filter(c => c.label.toLowerCase().includes(q)), sel = Math.min(S.sel, Math.max(0, filtered.length - 1));
    const statDefs = [{ v: 1, suffix: '+', label: 'Years experience', code: 'T-01', d: 0 }, { v: 9.5, suffix: '', label: 'CGPA', code: 'T-02', d: 1 }, { v: 2, suffix: '', label: 'Patents filed', code: 'T-03', d: 0 }, { v: 1, suffix: '', label: 'Springer publication', code: 'T-04', d: 0 }];
    const stack = this.stackData().map((g, i) => ({ ...g, n: '0' + (i + 1) }));
    const tr = this.trackList[S.track];
    return {
      heroA: hero === '1a', heroB: hero === '1b',
      showHud: !S.narrow, showLinks: !S.narrow, jumpLabel: S.narrow ? 'Menu' : '', jumpPad: S.narrow ? '12px' : '4px',
      heroABg: hero === '1a' ? 'var(--acc)' : 'transparent', heroAFg: hero === '1a' ? 'var(--accInk)' : 'var(--mute)',
      heroBBg: hero === '1b' ? 'var(--acc)' : 'transparent', heroBFg: hero === '1b' ? 'var(--accInk)' : 'var(--mute)',
      logoRocket: this.logoRocket, logoFlame: this.logoFlame, brandRef: this.brandRef,
      logoLaunch: (e) => { if (e.type === 'click') window.scrollTo({ top: 0, behavior: 'smooth' }); if (!this.logoT) this.logoT = performance.now(); },
      setHeroA: () => this.setState({ hero: '1a' }), setHeroB: () => this.setState({ hero: '1b' }),
      canvasRef: this.canvasRef, rocketRef: this.rocketRef, nozzleRef: this.nozzleRef, flameRef: this.flameRef, padRef: this.padRef,
      orbitRef: this.orbitRef, satRef: this.satRef, inputRef: this.inputRef, termRef: this.termRef, termScroll: this.termScroll,
      eqRef: this.eqRef, tlFill: this.tlFill, railFill: this.railFill, railRocket: this.railRocket,
      navItems: this.sections.map(l => { const on = S.active === l.toLowerCase(); return { label: l, go: () => this.scrollToId(l.toLowerCase()), bg: on ? 'var(--bg3)' : 'transparent', fg: on ? 'var(--ink)' : 'var(--mute)' }; }),
      socials: [{ short: 'GH', label: 'GitHub' }, { short: 'in', label: 'LinkedIn' }, { short: '</>', label: 'Code profile' }, { short: '@', label: 'Email' }],
      goTop: () => window.scrollTo({ top: 0, behavior: 'smooth' }), goProjects: () => this.scrollToId('projects'), goContact: () => this.scrollToId('contact'),
      themeIcon: light ? '☾' : '☀', toggleTheme: (e) => this.toggleTheme(e.clientX, e.clientY),
      typed: S.typed,
      countLabel: S.count > 0 ? 'T-MINUS' : 'STATUS', countValue: S.count > 0 ? '00:0' + S.count : 'GO', countHint: S.count > 0 ? 'HOLD · SYSTEMS NOMINAL' : 'SCROLL OR TAP TO LAUNCH',
      padStatus: S.count > 0 ? 'FUELING' : 'IGNITION',
      tapRocket: (e) => { e.stopPropagation(); this.launch(); },
      stats: statDefs.map(s => ({ ...s, shown: (s.v * S.p).toFixed(s.d) })),
      gpaShown: (9.5 * S.p).toFixed(1), gpaOffset: 276.5 * (1 - .95 * S.p),
      termLines: S.term, termInput: S.termInput,
      onTermInput: (e) => this.setState({ termInput: e.target.value }),
      onTermKey: (e) => { if (e.key === 'Enter') { this.hist.push(S.termInput); this.hi = this.hist.length; this.runCmd(S.termInput); } else if (e.key === 'ArrowUp' && this.hist.length) { this.hi = Math.max(0, (this.hi ?? this.hist.length) - 1); this.setState({ termInput: this.hist[this.hi] }); } },
      focusTerm: () => this.termRef.current && this.termRef.current.focus({ preventScroll: true }),
      stack,
      experience: [
        { when: '[2025 — PRESENT]', role: 'Software Development Engineer', org: '[Company]', desc: '[What you built and the impact — e.g. latency, scale, users.]' },
        { when: '[2024 — 2025]', role: '[Role]', org: '[Company]', desc: '[What you built and the impact.]' },
      ],
      research: [
        { kind: 'PATENT 01', title: '[Patent title]', meta: '[Filed · Application no. · Year]' },
        { kind: 'PATENT 02', title: '[Patent title]', meta: '[Filed · Application no. · Year]' },
        { kind: 'SPRINGER', title: '[Paper title]', meta: '[Conference / journal · Year]' },
      ],
      projects: [1, 2, 3, 4].map(i => ({ slot: 'rx-project-' + i, code: 'MISSION 0' + i, title: '[Project name]', year: '[Year]', desc: '[One-line description of the problem and what it does.]', tags: ['[Tech]', '[Tech]', '[Tech]'] })),
      nowLabel: S.playing ? 'NOW PLAYING' : 'PAUSED', track: tr, playLabel: S.playing ? 'Pause' : 'Play',
      togglePlay: () => this.setState({ playing: !S.playing }),
      bars24: Array.from({ length: 24 }, (_, i) => i),
      tracks: this.trackList.map((t, i) => ({ ...t, n: '0' + (i + 1), bg: i === S.track ? 'var(--bg3)' : 'transparent', pick: () => this.setState({ track: i, playing: true }) })),
      tele: S.tele,
      services: [
        { icon: '◉', n: '01', title: 'Voice AI agents', desc: 'Real-time voice assistants and phone agents with low-latency speech in and out.', tags: ['STT', 'TTS', 'WebRTC'] },
        { icon: '✦', n: '02', title: 'LLM features', desc: 'RAG, tool-calling agents and evals that make LLMs reliable inside your product.', tags: ['RAG', 'Agents', 'Evals'] },
        { icon: '▲', n: '03', title: 'Full-stack web apps', desc: 'Fast, polished web apps from database to UI, built to scale with your users.', tags: ['React', 'Next.js', 'Node'] },
        { icon: '⌘', n: '04', title: 'Backend & APIs', desc: 'Clean, documented APIs and real-time infrastructure that your team can build on.', tags: ['Python', 'FastAPI', 'WebSockets'] },
      ],
      certs: [1, 2, 3].map(i => ({ badge: 'C-0' + i, title: '[Certification name]', meta: '[Issuer · Year]' })),
      caseMetrics: [{ v: '[−00%]', l: '[Latency reduced]' }, { v: '[00k]', l: '[Users / calls served]' }, { v: '[00 wks]', l: '[Time to launch]' }],
      posts: [1, 2, 3].map(i => ({ slot: 'rx-post-' + i, tag: '[TOPIC]', meta: '[DATE · 5 MIN]', title: '[Post title]', desc: '[One-line summary of the post.]' })),
      form: S.form || { name: '', email: '', subject: '', message: '' },
      onField: (e) => this.setState({ form: { ...(S.form || {}), [e.target.name]: e.target.value }, sent: false }),
      sendLabel: S.sent ? '✓ Transmission sent' : '➤ Send Message',
      onSend: (e) => {
        e.preventDefault(); const f = S.form || {};
        window.open(`mailto:reach2romit.cs@gmail.com?subject=${encodeURIComponent(f.subject || 'Hello from romitx.online')}&body=${encodeURIComponent((f.message || '') + '\n\n— ' + (f.name || '') + ' (' + (f.email || '') + ')')}`);
        const r = e.currentTarget.querySelector('button').getBoundingClientRect(); this.burst(r.left + r.width / 2, r.top + r.height / 2, 1.2);
        this.setState({ sent: true });
      },
      connect: [
        { short: '@', label: 'Email', sub: 'reach2romit.cs@gmail.com', href: 'mailto:reach2romit.cs@gmail.com' },
        { short: 'GH', label: 'GitHub', sub: '', href: '#' },
        { short: 'in', label: 'LinkedIn', sub: '', href: '#' },
        { short: '</>', label: 'LeetCode', sub: '', href: '#' },
      ],
      paletteOpen: S.open, query: S.query,
      openPalette: () => this.openP(), closePalette: () => this.closeP(), stop: (e) => e.stopPropagation(),
      onQuery: (e) => this.setState({ query: e.target.value, sel: 0 }),
      onPalKey: (e) => {
        if (e.key === 'ArrowDown') { e.preventDefault(); this.setState({ sel: Math.min(sel + 1, filtered.length - 1) }); }
        if (e.key === 'ArrowUp') { e.preventDefault(); this.setState({ sel: Math.max(sel - 1, 0) }); }
        if (e.key === 'Enter' && filtered[sel]) { filtered[sel].run(); this.closeP(); }
      },
      results: filtered.map((c, i) => ({ label: c.label, kind: c.kind, bg: i === sel ? 'var(--acc)' : 'transparent', fg: i === sel ? 'var(--accInk)' : 'var(--ink)', hover: () => this.setState({ sel: i }), run: () => { c.run(); this.closeP(); } })),
    };
  }

  render() {
    const v = this.renderVals();
    return (
      <div style={{ position: "relative", minHeight: "100vh", color: "var(--ink)", overflowX: "hidden" }}>
        <canvas ref={v.canvasRef} style={{ position: "fixed", inset: "0", width: "100vw", height: "100vh", pointerEvents: "none", zIndex: "0" }} />
        <header style={{ position: "sticky", top: "0", zIndex: "20", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px", flexWrap: "wrap", padding: "16px 24px 0" }}>
          <button ref={v.brandRef} onClick={v.logoLaunch} onMouseEnter={v.logoLaunch} aria-label="RomitX — back to top" style={{ position: "relative", display: "flex", alignItems: "center", height: "52px", padding: "0 44px 0 0", background: "transparent", border: "0", cursor: "pointer", color: "var(--ink)" }}>
            <span style={{ font: "900 24px 'Archivo',sans-serif", fontStretch: "125%", letterSpacing: ".02em", lineHeight: "1" }}>
              ROMIT
            </span>
            <span style={{ font: "900 24px 'Archivo',sans-serif", fontStretch: "125%", lineHeight: "1", color: "var(--acc)" }}>
              X
            </span>
            <span ref={v.logoRocket} style={{ position: "absolute", left: "0", top: "0", width: "16px", height: "30px", display: "block", willChange: "transform", pointerEvents: "none" }}>
              <svg viewBox="0 0 16 30" style={{ width: "100%", height: "100%", overflow: "visible" }}>
                <path d="M8 0 C12 3.5 12.5 8 12.5 12 L12.5 22 L3.5 22 L3.5 12 C3.5 8 4 3.5 8 0Z" fill="var(--ink)" />
                <rect x="3.5" y="9" width="9" height="2.2" fill="var(--acc)" />
                <circle cx="8" cy="14.5" r="1.6" fill="var(--acc)" />
                <path d="M3.5 16 L0 24 L3.5 22Z M12.5 16 L16 24 L12.5 22Z" fill="var(--ink)" />
                <path d="M5 22 L11 22 L10 24.5 L6 24.5Z" fill="var(--ink)" />
              </svg>
              <span ref={v.logoFlame} style={{ position: "absolute", left: "5px", top: "24px", width: "6px", height: "14px", transformOrigin: "50% 0", borderRadius: "50% 50% 50% 50%/20% 20% 80% 80%", background: "linear-gradient(#FFF,#FFC98A 30%,#FF7A3A 60%,rgba(255,106,43,0))", filter: "blur(.4px)" }} />
            </span>
          </button>
          <nav style={{ display: "flex", alignItems: "center", gap: "2px", padding: "6px", border: "1px solid var(--line)", borderRadius: "999px", background: "var(--glass)", backdropFilter: "blur(18px)", flexWrap: "wrap", justifyContent: "center", maxWidth: "100%" }}>
            {v.showLinks && (
              <>
                {(v.navItems || []).map((n, i0) => (
                  <React.Fragment key={i0}>
                    <button onClick={n.go} style={{ font: "500 13px 'Archivo',sans-serif", color: n.fg, background: n.bg, border: "0", padding: "8px 10px", borderRadius: "999px", cursor: "pointer", transition: "all .25s" }}>
                      {n.label}
                    </button>
                  </React.Fragment>
                ))}
              </>
            )}
            <button onClick={v.openPalette} style={{ display: "flex", alignItems: "center", gap: "8px", marginLeft: "6px", font: "500 12px 'JetBrains Mono',monospace", color: "var(--mute)", background: "transparent", border: "1px solid var(--line)", borderRadius: "999px", padding: `4px 4px 4px ${v.jumpPad}`, cursor: "pointer" }}>
              {v.jumpLabel}
              <span style={{ padding: "2px 6px", borderRadius: "5px", background: "var(--bg3)", color: "var(--ink)" }}>
                ⌘K
              </span>
            </button>
            <button onClick={v.toggleTheme} title="Toggle theme" style={{ width: "34px", height: "34px", marginLeft: "4px", borderRadius: "50%", border: "1px solid var(--line)", background: "transparent", color: "var(--ink)", cursor: "pointer", fontSize: "14px" }}>
              {v.themeIcon}
            </button>
            <button onClick={v.goContact} style={{ marginLeft: "4px", font: "600 13px 'Archivo',sans-serif", color: "var(--accInk)", background: "var(--acc)", border: "0", padding: "10px 18px", borderRadius: "999px", cursor: "pointer" }}>
              Contact
            </button>
          </nav>
        </header>
        {v.heroA && (
          <>
            <section id="top" data-screen-label="Hero 1a" style={{ position: "relative", zIndex: "1", maxWidth: "1240px", margin: "0 auto", padding: "48px 56px 24px 24px", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,340px),1fr))", gap: "32px", alignItems: "end", minHeight: "calc(100vh - 140px)", boxSizing: "border-box" }}>
              <div style={{ paddingBottom: "80px", minWidth: "0" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <img src="assets/romit.png" alt="Romit Pal" style={{ width: "44px", height: "44px", borderRadius: "50%", objectFit: "cover", border: "1px solid var(--line)" }} />
                  <div style={{ font: "500 11px 'JetBrains Mono',monospace", letterSpacing: ".18em", color: "var(--mute)", lineHeight: "1.6" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "var(--ink)" }}>
                      <span style={{ position: "relative", width: "7px", height: "7px" }}>
                        <span style={{ position: "absolute", inset: "0", borderRadius: "50%", background: "var(--ok)" }} />
                        <span style={{ position: "absolute", inset: "0", borderRadius: "50%", background: "var(--ok)", animation: "ping 1.6s infinite" }} />
                      </span>
                      <span style={{ whiteSpace: "nowrap" }}>
                        CREW · ROMIT PAL
                      </span>
                    </div>
                    <div style={{ whiteSpace: "nowrap" }}>
                      SOFTWARE DEV ENGINEER
                    </div>
                  </div>
                </div>
                <h1 style={{ fontWeight: "800", fontStretch: "125%", fontSize: "clamp(56px,8.6vw,124px)", lineHeight: ".88", letterSpacing: "-.02em", margin: "34px 0 0", textTransform: "uppercase" }}>
                  Romit
                  <br />
                  Pal
                  <span style={{ color: "var(--acc)" }}>
                    .
                  </span>
                </h1>
                <div style={{ marginTop: "26px", font: "400 17px 'JetBrains Mono',monospace", display: "flex", alignItems: "center", gap: "10px", minHeight: "26px", whiteSpace: "nowrap" }}>
                  <span style={{ color: "var(--acc)" }}>
                    ▲
                  </span>
                  <span>
                    {v.typed}
                  </span>
                  <span style={{ width: "9px", height: "19px", background: "var(--acc)", animation: "blink 1s steps(1) infinite" }} />
                </div>
                <p style={{ maxWidth: "460px", fontSize: "17px", lineHeight: "1.6", color: "var(--mute)", margin: "16px 0 0", textWrap: "pretty" }}>
                  Software Development Engineer &amp; Full Stack AI Engineer. Building real-time voice AI &amp; LLM-powered systems.
                </p>
                <div style={{ display: "flex", gap: "10px", marginTop: "30px", flexWrap: "wrap", alignItems: "center" }}>
                  <button onClick={v.goProjects} style={{ font: "600 15px 'Archivo',sans-serif", color: "var(--accInk)", background: "var(--acc)", border: "0", padding: "15px 24px", borderRadius: "999px", cursor: "pointer", transition: "transform .2s", boxShadow: "0 10px 30px var(--glow)" }} className="rx-1">
                    View Projects →
                  </button>
                  <a href="#" style={{ fontWeight: "600", fontSize: "15px", color: "var(--ink)", border: "1px solid var(--line)", padding: "15px 22px", borderRadius: "999px", background: "var(--glass)", whiteSpace: "nowrap" }} className="rx-2">
                    Resume ↓
                  </a>
                  <div style={{ display: "flex", gap: "6px" }}>
                    {(v.socials || []).map((s, i0) => (
                      <React.Fragment key={i0}>
                        <a href="#" title={s.label} style={{ width: "48px", height: "48px", display: "grid", placeItems: "center", border: "1px solid var(--line)", borderRadius: "50%", font: "700 12px 'JetBrains Mono',monospace", color: "var(--ink)", background: "var(--glass)", transition: "all .2s" }} className="rx-3">
                          {s.short}
                        </a>
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              </div>
              <div style={{ position: "relative", height: "min(68vh,600px)", minHeight: "420px", marginBottom: "56px" }}>
                <div style={{ position: "absolute", right: "6px", top: "10px", textAlign: "right", font: "500 11px 'JetBrains Mono',monospace", letterSpacing: ".16em", color: "var(--mute)", lineHeight: "1.8" }}>
                  <div>
                    {v.countLabel}
                  </div>
                  <div style={{ font: "800 34px 'Archivo',sans-serif", fontStretch: "125%", color: "var(--ink)", letterSpacing: "0" }}>
                    {v.countValue}
                  </div>
                  <div style={{ color: "var(--acc)" }}>
                    {v.countHint}
                  </div>
                </div>
                <div style={{ position: "absolute", left: "calc(50% - 74px)", bottom: "22px", width: "22px", height: "78%", borderLeft: "1px solid var(--line)", borderRight: "1px solid var(--line)", background: "repeating-linear-gradient(45deg,transparent 0 9px,var(--line) 9px 10px),repeating-linear-gradient(-45deg,transparent 0 9px,var(--line) 9px 10px)" }} />
                <div style={{ position: "absolute", left: "calc(50% - 52px)", bottom: "52%", width: "36px", height: "1px", background: "var(--line)" }} />
                <div ref={v.rocketRef} onClick={v.tapRocket} style={{ position: "absolute", left: "calc(50% - 22px)", bottom: "22px", width: "44px", height: "min(58vh,480px)", cursor: "pointer", willChange: "transform" }}>
                  <svg viewBox="0 0 44 330" preserveAspectRatio="xMidYMax meet" style={{ width: "100%", height: "100%", overflow: "visible" }}>
                    <path d="M22 0 C31 16 33 34 33 52 L11 52 C11 34 13 16 22 0Z" fill="var(--rocket)" stroke="var(--rocketDark)" strokeOpacity=".35" strokeWidth=".8" />
                    <rect x="11" y="52" width="22" height="248" fill="var(--rocket)" stroke="var(--rocketDark)" strokeOpacity=".35" strokeWidth=".8" />
                    <rect x="11" y="96" width="22" height="16" fill="var(--rocketDark)" />
                    <rect x="5" y="118" width="6" height="10" fill="var(--rocketDark)" />
                    <rect x="33" y="118" width="6" height="10" fill="var(--rocketDark)" />
                    <text x="22" y="150" transform="rotate(90 22 150)" textAnchor="start" style={{ font: "800 9px 'Archivo',sans-serif", fontStretch: "125%", letterSpacing: "3px", fill: "var(--rocketDark)" }}>
                      ROMITX
                    </text>
                    <rect x="11" y="278" width="22" height="22" fill="var(--rocketDark)" />
                    <path d="M11 268 L1 316 L4 316 L13 284Z" fill="var(--rocketDark)" />
                    <path d="M33 268 L43 316 L40 316 L31 284Z" fill="var(--rocketDark)" />
                    <path d="M14 300 L30 300 L32 312 L12 312Z" fill="var(--rocketDark)" />
                  </svg>
                  <div ref={v.nozzleRef} style={{ position: "absolute", left: "50%", bottom: "-2px", width: "1px", height: "1px" }} />
                  <div ref={v.flameRef} style={{ position: "absolute", left: "calc(50% - 9px)", top: "calc(100% - 4px)", width: "18px", height: "110px", transformOrigin: "50% 0", transform: "scaleY(0)", borderRadius: "50% 50% 50% 50%/18% 18% 82% 82%", background: "linear-gradient(#FFFFFF,#FFD9A8 18%,#FF8A3D 45%,rgba(255,106,43,0))", filter: "blur(1.5px)", opacity: ".95" }} />
                </div>
                <div ref={v.padRef} style={{ position: "absolute", left: "8%", right: "8%", bottom: "0", height: "22px", borderTop: "1px solid var(--ink)", display: "flex", justifyContent: "space-between", alignItems: "flex-end", font: "500 10px 'JetBrains Mono',monospace", letterSpacing: ".2em", color: "var(--mute)" }}>
                  <span>
                    PAD RX-01
                  </span>
                  <span>
                    {v.padStatus}
                  </span>
                </div>
              </div>
            </section>
          </>
        )}
        {v.heroB && (
          <>
            <section id="top" data-screen-label="Hero 1b" style={{ position: "relative", zIndex: "1", maxWidth: "1240px", margin: "0 auto", padding: "48px 24px 40px", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", minHeight: "calc(100vh - 140px)", boxSizing: "border-box", justifyContent: "center" }}>
              <div ref={v.orbitRef} onClick={v.tapRocket} style={{ position: "relative", width: "min(92vw,560px)", height: "min(56vw,300px)", cursor: "pointer" }}>
                <svg viewBox="0 0 560 300" style={{ position: "absolute", inset: "0", width: "100%", height: "100%", overflow: "visible", zIndex: "1" }}>
                  <ellipse cx="280" cy="150" rx="270" ry="70" fill="none" stroke="var(--line)" strokeWidth="1.2" transform="rotate(-12 280 150)" />
                  <ellipse cx="280" cy="150" rx="200" ry="120" fill="none" stroke="var(--line)" strokeWidth="1" strokeDasharray="3 6" transform="rotate(18 280 150)" />
                </svg>
                <div style={{ position: "absolute", left: "50%", top: "50%", width: "min(36vw,190px)", height: "min(36vw,190px)", transform: "translate(-50%,-50%)", borderRadius: "50%", zIndex: "2", boxShadow: "0 0 0 1px rgba(150,190,255,.25),0 0 28px 4px rgba(120,170,255,.35),0 0 110px 20px var(--glow)" }}>
                  <img src="assets/romit.png" alt="Romit Pal" style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover", display: "block" }} />
                  <div style={{ position: "absolute", inset: "0", borderRadius: "50%", background: "radial-gradient(circle at 32% 28%,rgba(255,255,255,.22),rgba(255,255,255,0) 38%),radial-gradient(circle at 72% 78%,rgba(4,8,22,.78),rgba(4,8,22,0) 62%)", boxShadow: "inset -18px -22px 40px rgba(4,8,22,.55),inset 6px 6px 18px rgba(170,200,255,.25)" }} />
                  <div style={{ position: "absolute", inset: "-3px", borderRadius: "50%", background: "radial-gradient(circle,rgba(0,0,0,0) 64%,rgba(130,180,255,.35) 70%,rgba(130,180,255,0) 74%)" }} />
                </div>
                <svg viewBox="0 0 560 300" style={{ position: "absolute", inset: "0", width: "100%", height: "100%", overflow: "visible", zIndex: "3", pointerEvents: "none" }}>
                  <defs>
                    <clipPath id="frontHalf">
                      <rect x="0" y="150" width="560" height="200" />
                    </clipPath>
                  </defs>
                  <g transform="rotate(-12 280 150)">
                    <ellipse cx="280" cy="150" rx="270" ry="70" fill="none" stroke="var(--ink)" strokeOpacity=".28" strokeWidth="1.2" clipPath="url(#frontHalf)" />
                  </g>
                </svg>
                <div ref={v.satRef} style={{ position: "absolute", inset: "0", pointerEvents: "none" }}>
                  <span style={{ position: "absolute", width: "16px", height: "34px", transformOrigin: "50% 50%" }}>
                    <svg viewBox="0 0 16 34" style={{ width: "100%", height: "100%", overflow: "visible" }}>
                      <path d="M8 0 C12 4 12.5 9 12.5 13 L12.5 26 L3.5 26 L3.5 13 C3.5 9 4 4 8 0Z" fill="var(--ink)" />
                      <rect x="3.5" y="11" width="9" height="2.5" fill="var(--acc)" />
                      <path d="M3.5 20 L0 28 L3.5 26Z M12.5 20 L16 28 L12.5 26Z" fill="var(--ink)" />
                      <path d="M5 26 L11 26 L8 34Z" fill="#FFB36B" />
                    </svg>
                  </span>
                  <span style={{ position: "absolute", display: "flex", alignItems: "center", gap: "6px", font: "700 10px 'JetBrains Mono',monospace", letterSpacing: ".14em", color: "var(--mute)" }}>
                    <span style={{ width: "7px", height: "7px", borderRadius: "50%", background: "var(--ink)" }} />
                    LLM
                  </span>
                  <span style={{ position: "absolute", display: "flex", alignItems: "center", gap: "6px", font: "700 10px 'JetBrains Mono',monospace", letterSpacing: ".14em", color: "var(--mute)" }}>
                    <span style={{ width: "7px", height: "7px", borderRadius: "50%", background: "var(--ink)" }} />
                    VOICE
                  </span>
                </div>
              </div>
              <div style={{ marginTop: "30px", font: "500 11px 'JetBrains Mono',monospace", letterSpacing: ".24em", color: "var(--acc)" }}>
                MISSION RX-01 · SOFTWARE DEV ENGINEER
              </div>
              <h1 style={{ fontWeight: "800", fontStretch: "125%", fontSize: "clamp(52px,10vw,150px)", lineHeight: ".88", letterSpacing: "-.02em", margin: "18px 0 0", textTransform: "uppercase" }}>
                Romit Pal
                <span style={{ color: "var(--acc)" }}>
                  .
                </span>
              </h1>
              <div style={{ marginTop: "22px", font: "400 17px 'JetBrains Mono',monospace", display: "flex", alignItems: "center", gap: "10px", minHeight: "26px", whiteSpace: "nowrap" }}>
                <span style={{ color: "var(--acc)" }}>
                  ▲
                </span>
                <span>
                  {v.typed}
                </span>
                <span style={{ width: "9px", height: "19px", background: "var(--acc)", animation: "blink 1s steps(1) infinite" }} />
              </div>
              <div style={{ display: "flex", gap: "10px", marginTop: "30px", flexWrap: "wrap", justifyContent: "center" }}>
                <button onClick={v.goProjects} style={{ font: "600 15px 'Archivo',sans-serif", color: "var(--accInk)", background: "var(--acc)", border: "0", padding: "15px 24px", borderRadius: "999px", cursor: "pointer", boxShadow: "0 10px 30px var(--glow)" }}>
                  View Projects →
                </button>
                <a href="#" style={{ fontWeight: "600", fontSize: "15px", color: "var(--ink)", border: "1px solid var(--line)", padding: "15px 22px", borderRadius: "999px", background: "var(--glass)", whiteSpace: "nowrap" }} className="rx-4">
                  Resume ↓
                </a>
                {(v.socials || []).map((s, i0) => (
                  <React.Fragment key={i0}>
                    <a href="#" title={s.label} style={{ width: "50px", height: "50px", display: "grid", placeItems: "center", border: "1px solid var(--line)", borderRadius: "50%", font: "700 12px 'JetBrains Mono',monospace", color: "var(--ink)", background: "var(--glass)" }} className="rx-5">
                      {s.short}
                    </a>
                  </React.Fragment>
                ))}
              </div>
            </section>
          </>
        )}
        <section style={{ position: "relative", zIndex: "1", maxWidth: "1240px", margin: "0 auto", padding: "24px 24px 72px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", border: "1px solid var(--line)", borderRadius: "20px", overflow: "hidden", background: "var(--glass)", backdropFilter: "blur(14px)" }}>
            {(v.stats || []).map((s, i0) => (
              <React.Fragment key={i0}>
                <div style={{ padding: "26px", borderRight: "1px solid var(--line)", transition: "background .25s" }} className="rx-6">
                  <div style={{ font: "500 10px 'JetBrains Mono',monospace", letterSpacing: ".2em", color: "var(--mute)" }}>
                    {s.code}
                  </div>
                  <div style={{ fontWeight: "800", fontStretch: "125%", fontSize: "42px", marginTop: "10px" }}>
                    {s.shown}
                    <span style={{ color: "var(--acc)" }}>
                      {s.suffix}
                    </span>
                  </div>
                  <div style={{ fontSize: "14px", color: "var(--mute)", marginTop: "4px" }}>
                    {s.label}
                  </div>
                </div>
              </React.Fragment>
            ))}
          </div>
        </section>
        <section id="about" data-screen-label="About" data-reveal="1" style={{ position: "relative", zIndex: "1", maxWidth: "1240px", margin: "0 auto", padding: "90px 24px", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,420px),1fr))", gap: "48px", alignItems: "start" }}>
          <div>
            <div style={{ font: "500 11px 'JetBrains Mono',monospace", letterSpacing: ".24em", color: "var(--acc)" }}>
              STAGE 01 — ABOUT
            </div>
            <h2 style={{ fontWeight: "800", fontStretch: "125%", fontSize: "clamp(32px,4.2vw,54px)", lineHeight: "1", textTransform: "uppercase", margin: "18px 0 0", textWrap: "balance" }}>
              Software that listens and talks back.
            </h2>
            <p style={{ fontSize: "17px", lineHeight: "1.7", color: "var(--mute)", margin: "24px 0 0", maxWidth: "520px", textWrap: "pretty" }}>
              Software Development Engineer &amp; Full Stack AI Engineer focused on real-time voice AI and LLM-powered systems. Two patents filed, one Springer publication, 9.5 CGPA.
            </p>
            <p style={{ font: "400 13px 'JetBrains Mono',monospace", color: "var(--mute)", margin: "28px 0 0" }}>
              Mission console → try{' '}
              <span style={{ color: "var(--acc)" }}>
                help
              </span>
              ,{' '}
              <span style={{ color: "var(--acc)" }}>
                launch
              </span>
              {' '}or{' '}
              <span style={{ color: "var(--acc)" }}>
                theme
              </span>
            </p>
          </div>
          <div onClick={v.focusTerm} style={{ border: "1px solid var(--line)", borderRadius: "18px", background: "#061024", overflow: "hidden", boxShadow: "0 40px 80px -30px rgba(0,0,0,.6)", cursor: "text" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", padding: "12px 16px", borderBottom: "1px solid rgba(236,238,243,.08)" }}>
              <span style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#3A3F4D" }} />
              <span style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#3A3F4D" }} />
              <span style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#FF6A2B" }} />
              <span style={{ marginLeft: "10px", font: "500 12px 'JetBrains Mono',monospace", color: "#8B91A1" }}>
                romit@rx-01: ~/mission-control
              </span>
            </div>
            <div ref={v.termScroll} style={{ height: "310px", overflow: "auto", padding: "16px 18px", font: "400 14px/1.7 'JetBrains Mono',monospace", color: "#E6E8EE" }}>
              {(v.termLines || []).map((l, i0) => (
                <React.Fragment key={i0}>
                  <div style={{ whiteSpace: "pre-wrap", color: l.color }}>
                    {l.text}
                  </div>
                </React.Fragment>
              ))}
              <div style={{ display: "flex", gap: "8px" }}>
                <span style={{ color: "#4ADE9A" }}>
                  ➜
                </span>
                <span style={{ color: "#FF6A2B" }}>
                  ~
                </span>
                <input ref={v.termRef} value={v.termInput} onChange={v.onTermInput} onKeyDown={v.onTermKey} spellCheck="false" aria-label="Terminal input" style={{ flex: "1", minWidth: "0", background: "transparent", border: "0", outline: "none", color: "#F4F5F8", font: "400 14px 'JetBrains Mono',monospace", caretColor: "#FF6A2B" }} />
              </div>
            </div>
          </div>
        </section>
        <section id="services" data-screen-label="Services" data-reveal="1" style={{ position: "relative", zIndex: "1", maxWidth: "1240px", margin: "0 auto", padding: "90px 24px" }}>
          <div style={{ font: "500 11px 'JetBrains Mono',monospace", letterSpacing: ".24em", color: "var(--acc)" }}>
            STAGE 02 — SERVICES
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: "24px", flexWrap: "wrap", marginBottom: "40px" }}>
            <h2 style={{ fontWeight: "800", fontStretch: "125%", fontSize: "clamp(32px,4.2vw,54px)", lineHeight: "1", textTransform: "uppercase", margin: "18px 0 0" }}>
              What I build.
            </h2>
            <p style={{ maxWidth: "420px", fontSize: "16px", lineHeight: "1.6", color: "var(--mute)", margin: "0" }}>
              From first prototype to production. I take ownership end to end, so you get one engineer for the whole system.
            </p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,270px),1fr))", gap: "14px" }}>
            {(v.services || []).map((v, i0) => (
              <React.Fragment key={i0}>
                <div style={{ display: "flex", flexDirection: "column", gap: "14px", padding: "28px", border: "1px solid var(--line)", borderRadius: "20px", background: "var(--glass)", backdropFilter: "blur(10px)", transition: "all .4s cubic-bezier(.16,1,.3,1)" }} className="rx-7">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ width: "44px", height: "44px", display: "grid", placeItems: "center", borderRadius: "12px", background: "var(--acc)", color: "var(--accInk)", font: "700 14px 'JetBrains Mono',monospace" }}>
                      {v.icon}
                    </span>
                    <span style={{ font: "500 11px 'JetBrains Mono',monospace", letterSpacing: ".16em", color: "var(--mute)" }}>
                      {v.n}
                    </span>
                  </div>
                  <div style={{ fontWeight: "700", fontSize: "21px" }}>
                    {v.title}
                  </div>
                  <p style={{ fontSize: "15px", lineHeight: "1.6", color: "var(--mute)", margin: "0", textWrap: "pretty" }}>
                    {v.desc}
                  </p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginTop: "auto", paddingTop: "6px" }}>
                    {(v.tags || []).map((t, i1) => (
                      <React.Fragment key={i1}>
                        <span style={{ font: "500 11px 'JetBrains Mono',monospace", padding: "5px 10px", borderRadius: "999px", border: "1px solid var(--line)", color: "var(--ink)" }}>
                          {t}
                        </span>
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              </React.Fragment>
            ))}
          </div>
        </section>
        <section id="stack" data-screen-label="Stack" data-reveal="1" style={{ position: "relative", zIndex: "1", maxWidth: "1240px", margin: "0 auto", padding: "90px 24px" }}>
          <div style={{ font: "500 11px 'JetBrains Mono',monospace", letterSpacing: ".24em", color: "var(--acc)" }}>
            STAGE 03 — STACK
          </div>
          <h2 style={{ fontWeight: "800", fontStretch: "125%", fontSize: "clamp(32px,4.2vw,54px)", lineHeight: "1", textTransform: "uppercase", margin: "18px 0 40px" }}>
            The stack.
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: "14px" }}>
            {(v.stack || []).map((g, i0) => (
              <React.Fragment key={i0}>
                <div style={{ padding: "24px", border: "1px solid var(--line)", borderRadius: "18px", background: "var(--glass)", backdropFilter: "blur(10px)", transition: "all .3s" }} className="rx-8">
                  <div style={{ display: "flex", justifyContent: "space-between", font: "500 11px 'JetBrains Mono',monospace", letterSpacing: ".18em", color: "var(--mute)" }}>
                    <span>
                      {g.title}
                    </span>
                    <span style={{ color: "var(--acc)" }}>
                      {g.n}
                    </span>
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "18px" }}>
                    {(g.items || []).map((it, i1) => (
                      <React.Fragment key={i1}>
                        <span style={{ font: "500 13px 'JetBrains Mono',monospace", padding: "7px 11px", borderRadius: "999px", border: "1px solid var(--line)", color: "var(--ink)" }}>
                          {it}
                        </span>
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              </React.Fragment>
            ))}
          </div>
        </section>
        <section id="experience" data-screen-label="Experience" data-reveal="1" style={{ position: "relative", zIndex: "1", maxWidth: "1240px", margin: "0 auto", padding: "90px 24px" }}>
          <div style={{ font: "500 11px 'JetBrains Mono',monospace", letterSpacing: ".24em", color: "var(--acc)" }}>
            STAGE 04 — EXPERIENCE
          </div>
          <h2 style={{ fontWeight: "800", fontStretch: "125%", fontSize: "clamp(32px,4.2vw,54px)", lineHeight: "1", textTransform: "uppercase", margin: "18px 0 48px" }}>
            Experience.
          </h2>
          <div style={{ position: "relative", paddingLeft: "40px" }}>
            <div style={{ position: "absolute", left: "9px", top: "6px", bottom: "6px", width: "1px", background: "var(--line)" }} />
            <div ref={v.tlFill} style={{ position: "absolute", left: "8px", top: "6px", width: "3px", height: "0", borderRadius: "3px", background: "linear-gradient(var(--acc),transparent 0%,var(--acc))", boxShadow: "0 0 12px var(--acc)" }} />
            <div style={{ display: "flex", flexDirection: "column", gap: "48px" }}>
              {(v.experience || []).map((e, i0) => (
                <React.Fragment key={i0}>
                  <div style={{ position: "relative", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,220px),1fr))", gap: "10px 40px" }}>
                    <span style={{ position: "absolute", left: "-40px", top: "2px", width: "19px", height: "19px", borderRadius: "50%", background: "var(--bg)", border: "1px solid var(--acc)", display: "grid", placeItems: "center" }}>
                      <span style={{ width: "7px", height: "7px", borderRadius: "50%", background: "var(--acc)" }} />
                    </span>
                    <div style={{ font: "500 12px 'JetBrains Mono',monospace", color: "var(--mute)", letterSpacing: ".12em", paddingTop: "4px" }}>
                      {e.when}
                    </div>
                    <div style={{ gridColumn: "span 2", minWidth: "0" }}>
                      <div style={{ fontWeight: "700", fontSize: "24px" }}>
                        {e.role}
                      </div>
                      <div style={{ fontSize: "16px", color: "var(--acc)", marginTop: "4px" }}>
                        {e.org}
                      </div>
                      <p style={{ fontSize: "16px", lineHeight: "1.65", color: "var(--mute)", margin: "12px 0 0", textWrap: "pretty" }}>
                        {e.desc}
                      </p>
                    </div>
                  </div>
                </React.Fragment>
              ))}
            </div>
          </div>
        </section>
        <section id="education" data-screen-label="Education" data-reveal="1" style={{ position: "relative", zIndex: "1", maxWidth: "1240px", margin: "0 auto", padding: "90px 24px" }}>
          <div style={{ font: "500 11px 'JetBrains Mono',monospace", letterSpacing: ".24em", color: "var(--acc)" }}>
            STAGE 05 — EDUCATION
          </div>
          <div style={{ marginTop: "28px", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,320px),1fr))", border: "1px solid var(--line)", borderRadius: "22px", overflow: "hidden", background: "var(--glass)", backdropFilter: "blur(10px)" }}>
            <div style={{ padding: "36px" }}>
              <div style={{ font: "500 12px 'JetBrains Mono',monospace", color: "var(--mute)", letterSpacing: ".12em" }}>
                [YEARS]
              </div>
              <div style={{ fontWeight: "800", fontStretch: "125%", fontSize: "28px", textTransform: "uppercase", marginTop: "12px" }}>
                [Degree, Major]
              </div>
              <div style={{ fontSize: "17px", color: "var(--acc)", marginTop: "8px" }}>
                [University]
              </div>
            </div>
            <div style={{ padding: "36px", borderLeft: "1px solid var(--line)", display: "flex", alignItems: "center", gap: "28px" }}>
              <div style={{ position: "relative", width: "132px", height: "132px", flex: "none" }}>
                <svg viewBox="0 0 100 100" style={{ width: "100%", height: "100%", transform: "rotate(-90deg)" }}>
                  <circle cx="50" cy="50" r="44" fill="none" stroke="var(--line)" strokeWidth="4" />
                  <circle cx="50" cy="50" r="44" fill="none" stroke="var(--acc)" strokeWidth="4" strokeLinecap="round" strokeDasharray="276.5" strokeDashoffset={v.gpaOffset} />
                </svg>
                <div style={{ position: "absolute", inset: "0", display: "grid", placeItems: "center", fontWeight: "800", fontStretch: "125%", fontSize: "30px" }}>
                  {v.gpaShown}
                </div>
              </div>
              <div>
                <div style={{ font: "500 11px 'JetBrains Mono',monospace", letterSpacing: ".2em", color: "var(--mute)" }}>
                  CGPA
                </div>
                <div style={{ fontSize: "16px", color: "var(--mute)", marginTop: "6px" }}>
                  out of 10
                </div>
              </div>
            </div>
          </div>
        </section>
        <section id="research" data-screen-label="Research" data-reveal="1" style={{ position: "relative", zIndex: "1", maxWidth: "1240px", margin: "0 auto", padding: "90px 24px" }}>
          <div style={{ font: "500 11px 'JetBrains Mono',monospace", letterSpacing: ".24em", color: "var(--acc)" }}>
            STAGE 06 — RESEARCH
          </div>
          <h2 style={{ fontWeight: "800", fontStretch: "125%", fontSize: "clamp(32px,4.2vw,54px)", lineHeight: "1", textTransform: "uppercase", margin: "18px 0 40px" }}>
            Patents &amp; papers.
          </h2>
          <div style={{ display: "flex", flexDirection: "column", borderTop: "1px solid var(--line)" }}>
            {(v.research || []).map((r, i0) => (
              <React.Fragment key={i0}>
                <a href="#" style={{ display: "grid", gridTemplateColumns: "minmax(90px,140px) minmax(0,1fr) auto", gap: "24px", alignItems: "center", padding: "28px 8px", borderBottom: "1px solid var(--line)", color: "var(--ink)", transition: "all .3s" }} className="rx-9">
                  <span style={{ font: "500 11px 'JetBrains Mono',monospace", letterSpacing: ".18em", color: "var(--acc)" }}>
                    {r.kind}
                  </span>
                  <span>
                    <span style={{ display: "block", fontWeight: "700", fontSize: "21px" }}>
                      {r.title}
                    </span>
                    <span style={{ display: "block", fontSize: "14px", color: "var(--mute)", marginTop: "6px" }}>
                      {r.meta}
                    </span>
                  </span>
                  <span style={{ fontSize: "20px", color: "var(--acc)" }}>
                    ↗
                  </span>
                </a>
              </React.Fragment>
            ))}
          </div>
        </section>
        <section id="projects" data-screen-label="Projects" data-reveal="1" style={{ position: "relative", zIndex: "1", maxWidth: "1240px", margin: "0 auto", padding: "90px 24px" }}>
          <div style={{ font: "500 11px 'JetBrains Mono',monospace", letterSpacing: ".24em", color: "var(--acc)" }}>
            STAGE 07 — PROJECTS
          </div>
          <h2 style={{ fontWeight: "800", fontStretch: "125%", fontSize: "clamp(32px,4.2vw,54px)", lineHeight: "1", textTransform: "uppercase", margin: "18px 0 40px" }}>
            Projects.
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,460px),1fr))", gap: "20px" }}>
            {(v.projects || []).map((p, i0) => (
              <React.Fragment key={i0}>
                <div style={{ border: "1px solid var(--line)", borderRadius: "22px", background: "var(--glass)", backdropFilter: "blur(10px)", overflow: "hidden", transition: "all .4s cubic-bezier(.2,.7,.2,1)" }} className="rx-10">
                  <div style={{ position: "relative", aspectRatio: "16/10", background: "var(--bg3)" }}>
                    <image-slot id={p.slot} shape="rect" placeholder="Drop project screenshot or GIF" />
                    <div style={{ position: "absolute", top: "12px", left: "12px", right: "12px", display: "flex", justifyContent: "space-between", pointerEvents: "none", font: "500 10px 'JetBrains Mono',monospace", letterSpacing: ".16em" }}>
                      <span style={{ padding: "5px 9px", borderRadius: "999px", background: "var(--glass)", backdropFilter: "blur(8px)", color: "var(--ink)" }}>
                        {p.code}
                      </span>
                      <span style={{ display: "flex", alignItems: "center", gap: "6px", padding: "5px 9px", borderRadius: "999px", background: "var(--glass)", backdropFilter: "blur(8px)", color: "var(--ok)" }}>
                        <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "var(--ok)" }} />
                        LIVE
                      </span>
                    </div>
                  </div>
                  <div style={{ padding: "24px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "12px" }}>
                      <div style={{ fontWeight: "800", fontSize: "22px" }}>
                        {p.title}
                      </div>
                      <span style={{ font: "500 12px 'JetBrains Mono',monospace", color: "var(--mute)" }}>
                        {p.year}
                      </span>
                    </div>
                    <p style={{ fontSize: "15px", lineHeight: "1.6", color: "var(--mute)", margin: "10px 0 0" }}>
                      {p.desc}
                    </p>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginTop: "16px" }}>
                      {(p.tags || []).map((t, i1) => (
                        <React.Fragment key={i1}>
                          <span style={{ font: "500 11px 'JetBrains Mono',monospace", padding: "5px 10px", borderRadius: "999px", border: "1px solid var(--line)", color: "var(--mute)" }}>
                            {t}
                          </span>
                        </React.Fragment>
                      ))}
                    </div>
                    <div style={{ display: "flex", gap: "18px", marginTop: "20px", font: "600 14px 'Archivo',sans-serif" }}>
                      <a href="#">
                        Live demo ↗
                      </a>
                      <a href="#" style={{ color: "var(--mute)" }}>
                        Source
                      </a>
                    </div>
                  </div>
                </div>
              </React.Fragment>
            ))}
          </div>
        </section>
        <section id="writing" data-screen-label="Writing" data-reveal="1" style={{ position: "relative", zIndex: "1", maxWidth: "1240px", margin: "0 auto", padding: "90px 24px" }}>
          <div style={{ font: "500 11px 'JetBrains Mono',monospace", letterSpacing: ".24em", color: "var(--acc)" }}>
            STAGE 08 — WRITING
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: "24px", flexWrap: "wrap", marginBottom: "32px" }}>
            <h2 style={{ fontWeight: "800", fontStretch: "125%", fontSize: "clamp(32px,4.2vw,54px)", lineHeight: "1", textTransform: "uppercase", margin: "18px 0 0" }}>
              Writing.
            </h2>
            <a href="#" style={{ font: "600 14px 'Archivo',sans-serif" }}>
              All posts →
            </a>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,300px),1fr))", gap: "16px" }}>
            {(v.posts || []).map((b, i0) => (
              <React.Fragment key={i0}>
                <a href="#" style={{ display: "flex", flexDirection: "column", border: "1px solid var(--line)", borderRadius: "20px", background: "var(--glass)", backdropFilter: "blur(10px)", overflow: "hidden", color: "var(--ink)", transition: "all .4s cubic-bezier(.16,1,.3,1)" }} className="rx-11">
                  <div style={{ position: "relative", aspectRatio: "16/9", background: "var(--bg3)" }}>
                    <image-slot id={b.slot} shape="rect" placeholder="Cover image" />
                  </div>
                  <div style={{ padding: "22px", display: "flex", flexDirection: "column", gap: "10px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", font: "500 11px 'JetBrains Mono',monospace", letterSpacing: ".14em", color: "var(--mute)" }}>
                      <span style={{ color: "var(--acc)", whiteSpace: "nowrap" }}>
                        {b.tag}
                      </span>
                      <span style={{ whiteSpace: "nowrap" }}>
                        {b.meta}
                      </span>
                    </div>
                    <div style={{ fontWeight: "700", fontSize: "19px", lineHeight: "1.3" }}>
                      {b.title}
                    </div>
                    <p style={{ fontSize: "14px", lineHeight: "1.6", color: "var(--mute)", margin: "0" }}>
                      {b.desc}
                    </p>
                  </div>
                </a>
              </React.Fragment>
            ))}
          </div>
        </section>
        <section id="music" data-screen-label="Music" data-reveal="1" style={{ position: "relative", zIndex: "1", maxWidth: "1240px", margin: "0 auto", padding: "90px 24px" }}>
          <div style={{ font: "500 11px 'JetBrains Mono',monospace", letterSpacing: ".24em", color: "var(--acc)" }}>
            STAGE 09 — MUSIC
          </div>
          <div style={{ marginTop: "28px", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,360px),1fr))", gap: "20px" }}>
            <div style={{ display: "flex", gap: "22px", alignItems: "center", padding: "24px", border: "1px solid var(--line)", borderRadius: "22px", background: "var(--glass)", backdropFilter: "blur(10px)", flexWrap: "wrap" }}>
              <div style={{ flex: "none", width: "140px", height: "140px" }}>
                <image-slot id="music-cover" shape="circle" placeholder="Cover art" />
              </div>
              <div style={{ minWidth: "180px", flex: "1" }}>
                <div style={{ font: "500 11px 'JetBrains Mono',monospace", letterSpacing: ".2em", color: "var(--acc)" }}>
                  {v.nowLabel}
                </div>
                <div style={{ fontWeight: "800", fontSize: "24px", marginTop: "8px" }}>
                  {v.track.title}
                </div>
                <div style={{ fontSize: "15px", color: "var(--mute)", marginTop: "4px" }}>
                  {v.track.artist}
                </div>
                <div ref={v.eqRef} style={{ display: "flex", alignItems: "flex-end", gap: "3px", height: "32px", marginTop: "16px" }}>
                  {(v.bars24 || []).map((b, i0) => (
                    <React.Fragment key={i0}>
                      <span style={{ flex: "1", height: "20%", borderRadius: "2px", background: "var(--acc)" }} />
                    </React.Fragment>
                  ))}
                </div>
                <button onClick={v.togglePlay} style={{ marginTop: "16px", font: "600 14px 'Archivo',sans-serif", color: "var(--accInk)", background: "var(--acc)", border: "0", padding: "10px 18px", borderRadius: "999px", cursor: "pointer" }}>
                  {v.playLabel}
                </button>
              </div>
            </div>
            <div style={{ border: "1px solid var(--line)", borderRadius: "22px", background: "var(--glass)", backdropFilter: "blur(10px)", padding: "8px", display: "flex", flexDirection: "column", gap: "2px" }}>
              {(v.tracks || []).map((t, i0) => (
                <React.Fragment key={i0}>
                  <button onClick={t.pick} style={{ width: "100%", display: "grid", gridTemplateColumns: "32px minmax(0,1fr) auto", gap: "14px", alignItems: "center", padding: "14px 16px", border: "0", borderRadius: "14px", background: t.bg, color: "var(--ink)", textAlign: "left", cursor: "pointer", fontFamily: "'Archivo',sans-serif" }} className="rx-12">
                    <span style={{ font: "500 12px 'JetBrains Mono',monospace", color: "var(--acc)" }}>
                      {t.n}
                    </span>
                    <span>
                      <span style={{ display: "block", fontWeight: "600", fontSize: "15px" }}>
                        {t.title}
                      </span>
                      <span style={{ display: "block", fontSize: "13px", color: "var(--mute)", marginTop: "2px" }}>
                        {t.artist}
                      </span>
                    </span>
                    <span style={{ font: "500 12px 'JetBrains Mono',monospace", color: "var(--mute)" }}>
                      {t.len}
                    </span>
                  </button>
                </React.Fragment>
              ))}
            </div>
          </div>
        </section>
        <section id="contact" data-screen-label="Contact" data-reveal="1" style={{ position: "relative", zIndex: "1", maxWidth: "1240px", margin: "0 auto", padding: "100px 24px 60px" }}>
          <div style={{ border: "1px solid var(--line)", borderRadius: "30px", background: "var(--glass)", backdropFilter: "blur(14px)", padding: "clamp(32px,6vw,80px)" }}>
            <div style={{ font: "500 11px 'JetBrains Mono',monospace", letterSpacing: ".24em", color: "var(--acc)" }}>
              STAGE 10 — CONTACT
            </div>
            <div style={{ display: "inline-flex", alignItems: "center", gap: "10px", marginTop: "22px", padding: "8px 14px", border: "1px solid var(--line)", borderRadius: "999px", font: "500 12px 'JetBrains Mono',monospace", letterSpacing: ".1em", color: "var(--ink)" }}>
              <span style={{ position: "relative", width: "8px", height: "8px" }}>
                <span style={{ position: "absolute", inset: "0", borderRadius: "50%", background: "var(--ok)" }} />
                <span style={{ position: "absolute", inset: "0", borderRadius: "50%", background: "var(--ok)", animation: "ping 1.6s infinite" }} />
              </span>
              AVAILABLE FOR FREELANCE · REPLIES WITHIN 24H
            </div>
            <h2 style={{ fontWeight: "800", fontStretch: "125%", fontSize: "clamp(40px,7vw,100px)", lineHeight: ".92", textTransform: "uppercase", margin: "20px 0 0", maxWidth: "1000px" }}>
              Ready for{' '}
              <span style={{ color: "var(--acc)" }}>
                liftoff?
              </span>
            </h2>
            <p style={{ fontSize: "18px", color: "var(--mute)", margin: "20px 0 0", maxWidth: "520px" }}>
              Have a product in mind? I help teams ship voice AI and LLM features, from prototype to production.
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,340px),1fr))", gap: "20px", marginTop: "44px" }}>
              <form onSubmit={v.onSend} style={{ display: "flex", flexDirection: "column", gap: "18px", padding: "28px", border: "1px solid var(--line)", borderRadius: "22px", background: "var(--bg2)" }}>
                <div style={{ font: "500 11px 'JetBrains Mono',monospace", letterSpacing: ".24em", color: "var(--mute)" }}>
                  TRANSMISSION
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: "14px" }}>
                  <label style={{ display: "flex", flexDirection: "column", gap: "8px", font: "500 11px 'JetBrains Mono',monospace", letterSpacing: ".18em", color: "var(--mute)" }}>
                    NAME
                    <input name="name" value={v.form.name} onChange={v.onField} placeholder="Your name" required style={{ font: "400 15px 'Archivo',sans-serif", letterSpacing: "0", color: "var(--ink)", background: "var(--bg3)", border: "1px solid var(--line)", borderRadius: "12px", padding: "14px 16px", outline: "none" }} className="rx-13" />
                  </label>
                  <label style={{ display: "flex", flexDirection: "column", gap: "8px", font: "500 11px 'JetBrains Mono',monospace", letterSpacing: ".18em", color: "var(--mute)" }}>
                    EMAIL
                    <input name="email" type="email" value={v.form.email} onChange={v.onField} placeholder="your@email.com" required style={{ font: "400 15px 'Archivo',sans-serif", letterSpacing: "0", color: "var(--ink)", background: "var(--bg3)", border: "1px solid var(--line)", borderRadius: "12px", padding: "14px 16px", outline: "none" }} className="rx-14" />
                  </label>
                </div>
                <label style={{ display: "flex", flexDirection: "column", gap: "8px", font: "500 11px 'JetBrains Mono',monospace", letterSpacing: ".18em", color: "var(--mute)" }}>
                  SUBJECT
                  <input name="subject" value={v.form.subject} onChange={v.onField} placeholder="What's this about?" style={{ font: "400 15px 'Archivo',sans-serif", letterSpacing: "0", color: "var(--ink)", background: "var(--bg3)", border: "1px solid var(--line)", borderRadius: "12px", padding: "14px 16px", outline: "none" }} className="rx-15" />
                </label>
                <label style={{ display: "flex", flexDirection: "column", gap: "8px", font: "500 11px 'JetBrains Mono',monospace", letterSpacing: ".18em", color: "var(--mute)" }}>
                  MESSAGE
                  <textarea name="message" value={v.form.message} onChange={v.onField} placeholder="Your message…" rows="5" required style={{ font: "400 15px/1.6 'Archivo',sans-serif", letterSpacing: "0", color: "var(--ink)", background: "var(--bg3)", border: "1px solid var(--line)", borderRadius: "12px", padding: "14px 16px", outline: "none", resize: "vertical" }} className="rx-16" />
                </label>
                <button type="submit" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "10px", font: "600 16px 'Archivo',sans-serif", color: "var(--accInk)", background: "var(--acc)", border: "0", padding: "17px 24px", borderRadius: "999px", cursor: "pointer", boxShadow: "0 10px 30px var(--glow)", transition: "transform .2s" }} className="rx-17">
                  {v.sendLabel}
                </button>
              </form>
              <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                <div style={{ flex: "1", padding: "28px", border: "1px solid var(--line)", borderRadius: "22px", background: "var(--bg2)" }}>
                  <div style={{ font: "500 11px 'JetBrains Mono',monospace", letterSpacing: ".24em", color: "var(--mute)" }}>
                    CONNECT
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "6px", marginTop: "18px" }}>
                    {(v.connect || []).map((c, i0) => (
                      <React.Fragment key={i0}>
                        <a href={c.href} target="_blank" style={{ display: "flex", alignItems: "center", gap: "16px", padding: "10px", margin: "0 -10px", borderRadius: "14px", color: "var(--ink)", transition: "background .2s" }} className="rx-18">
                          <span style={{ width: "46px", height: "46px", flex: "none", display: "grid", placeItems: "center", borderRadius: "12px", background: "var(--acc)", color: "var(--accInk)", font: "700 13px 'JetBrains Mono',monospace" }}>
                            {c.short}
                          </span>
                          <span style={{ minWidth: "0", flex: "1" }}>
                            <span style={{ display: "block", fontWeight: "600", fontSize: "16px" }}>
                              {c.label}
                            </span>
                            <span style={{ display: "block", fontSize: "13px", color: "var(--mute)", marginTop: "2px", overflowWrap: "anywhere" }}>
                              {c.sub}
                            </span>
                          </span>
                          <span style={{ color: "var(--acc)" }}>
                            ↗
                          </span>
                        </a>
                      </React.Fragment>
                    ))}
                  </div>
                </div>
                <div style={{ padding: "28px", border: "1px solid var(--line)", borderRadius: "22px", background: "var(--bg2)" }}>
                  <div style={{ font: "500 11px 'JetBrains Mono',monospace", letterSpacing: ".24em", color: "var(--mute)" }}>
                    GROUND STATION
                  </div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", marginTop: "14px", flexWrap: "wrap" }}>
                    <span style={{ fontSize: "17px" }}>
                      Kolkata, West Bengal, India
                    </span>
                    <span style={{ font: "500 11px 'JetBrains Mono',monospace", letterSpacing: ".12em", color: "var(--acc)" }}>
                      22.57°N · 88.36°E
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "12px", marginTop: "36px", font: "500 11px 'JetBrains Mono',monospace", color: "var(--mute)", letterSpacing: ".14em" }}>
            <span>
              © 2026 ROMIT KUMAR PAL · ROMITX
            </span>
            <span>
              ⌘K TO NAVIGATE · TAP ANYWHERE
            </span>
          </div>
        </section>
        {v.showHud && (
          <>
            <div style={{ position: "fixed", right: "18px", top: "110px", bottom: "110px", width: "2px", zIndex: "15", pointerEvents: "none" }}>
              <div style={{ position: "absolute", inset: "0", background: "var(--line)", borderRadius: "2px" }} />
              <div ref={v.railFill} style={{ position: "absolute", left: "0", right: "0", bottom: "0", height: "0", background: "var(--acc)", borderRadius: "2px", boxShadow: "0 0 10px var(--acc)" }} />
              <div ref={v.railRocket} style={{ position: "absolute", left: "-5px", bottom: "0", width: "12px", height: "22px", transform: "translateY(50%)" }}>
                <svg viewBox="0 0 12 22" style={{ width: "100%", height: "100%" }}>
                  <path d="M6 0 C9 3 9.5 6 9.5 9 L9.5 18 L2.5 18 L2.5 9 C2.5 6 3 3 6 0Z" fill="var(--ink)" />
                  <path d="M3.5 18 L8.5 18 L6 22Z" fill="var(--acc)" />
                </svg>
              </div>
            </div>
            <div style={{ position: "fixed", right: "44px", bottom: "16px", zIndex: "15", display: "flex", gap: "16px", padding: "10px 16px", border: "1px solid var(--line)", borderRadius: "999px", background: "var(--glass)", backdropFilter: "blur(14px)", font: "500 10px 'JetBrains Mono',monospace", letterSpacing: ".14em", color: "var(--mute)", flexWrap: "wrap" }}>
              <span>
                T+{' '}
                <span style={{ color: "var(--ink)" }}>
                  {v.tele.t}
                </span>
              </span>
              <span>
                ALT{' '}
                <span style={{ color: "var(--ink)" }}>
                  {v.tele.alt} KM
                </span>
              </span>
              <span>
                VEL{' '}
                <span style={{ color: "var(--ink)" }}>
                  {v.tele.vel} KM/S
                </span>
              </span>
              <span style={{ color: "var(--acc)" }}>
                {v.tele.stage}
              </span>
            </div>
          </>
        )}
        {v.paletteOpen && (
          <>
            <div onClick={v.closePalette} style={{ position: "fixed", inset: "0", zIndex: "50", background: "rgba(0,0,0,.45)", backdropFilter: "blur(6px)", display: "flex", justifyContent: "center", paddingTop: "14vh" }}>
              <div onClick={v.stop} style={{ width: "min(92vw,560px)", height: "fit-content", background: "var(--bg2)", borderRadius: "18px", border: "1px solid var(--line)", boxShadow: "0 40px 80px rgba(0,0,0,.5)", overflow: "hidden" }}>
                <input ref={v.inputRef} value={v.query} onChange={v.onQuery} onKeyDown={v.onPalKey} placeholder="Set course for…" style={{ width: "100%", boxSizing: "border-box", border: "0", borderBottom: "1px solid var(--line)", background: "transparent", padding: "18px 20px", font: "500 16px 'Archivo',sans-serif", color: "var(--ink)", outline: "none" }} />
                <div style={{ padding: "8px", maxHeight: "360px", overflow: "auto" }}>
                  {(v.results || []).map((r, i0) => (
                    <React.Fragment key={i0}>
                      <div onMouseEnter={r.hover} onClick={r.run} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 14px", borderRadius: "10px", cursor: "pointer", background: r.bg, color: r.fg }}>
                        <span style={{ fontSize: "15px", fontWeight: "500" }}>
                          {r.label}
                        </span>
                        <span style={{ font: "500 10px 'JetBrains Mono',monospace", letterSpacing: ".14em", opacity: ".8" }}>
                          {r.kind}
                        </span>
                      </div>
                    </React.Fragment>
                  ))}
                </div>
                <div style={{ display: "flex", gap: "16px", padding: "10px 16px", borderTop: "1px solid var(--line)", font: "500 11px 'JetBrains Mono',monospace", color: "var(--mute)" }}>
                  <span>
                    ↑↓ navigate
                  </span>
                  <span>
                    ↵ select
                  </span>
                  <span>
                    esc close
                  </span>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    );
  }
}

export default App;
