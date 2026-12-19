/* =========================================================
   site.js — shared motion for xingdiwang.com
   Load it in <head> WITHOUT defer:  <script src="site.js"></script>
   Every page gets: harmonic circle menu + circle page transition.
   Page-specific effects are called from each page:
     XW.loader()             spiral intro (home, first visit)
     XW.asciiName(pre)       stretched ASCII name (home)
     XW.homeCarousel(el)     dither-glitch carousel (home)
     XW.score(stage, list)   graphic score (music)
     XW.tarot(stage, items)  tarot cards (installation, plugin)
     XW.ditherReveal(sel)    images develop from dots (visual, mutant idra)
     XW.ditherCarousel(el)   dots at rest, colour on hover (photography)
     XW.readLine(sel)        red reading line (mutant idra)
   ========================================================= */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var H = document.documentElement;

  var PAGES = [
    ['index.html', 'Home'],
    ['music.html', 'Music'],
    ['installation.html', 'Installation'],
    ['synthesizers.html', 'Plugin'],
    ['visual.html', 'Visual Design'],
    ['photo.html', 'Photography']
  ];
  var EXTRA = { 'mutantidra.html': ['Mutant Idra', 'installation.html'] };

  function fileOf(href) {
    var f = String(href).split('#')[0].split('?')[0].split('/').pop();
    return f || 'index.html';
  }
  var here = fileOf(location.pathname);
  function nameOf(href) {
    var f = fileOf(href);
    for (var i = 0; i < PAGES.length; i++) if (PAGES[i][0] === f) return PAGES[i][1];
    return EXTRA[f] ? EXTRA[f][0] : '';
  }

  function ss(k, v) {
    try {
      if (v === undefined) return sessionStorage.getItem(k);
      if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v);
    } catch (e) { return null; }
  }

  /* ---------- runs immediately in <head> ---------- */
  var arriving = ss('xwVeil');
  ss('xwVeil', null);
  if (arriving && !reduce) {
    H.style.setProperty('--xw-name', JSON.stringify(arriving));
    H.classList.add('xw-in');
    setTimeout(function () { H.classList.remove('xw-in'); }, 1000);
  }
  var needLoader = here === 'index.html' && !ss('xwLoaded') && !reduce && !arriving;
  if (needLoader) H.classList.add('xw-loading');

  /* ---------- helpers ---------- */
  function spiralD(cx, cy, turns, rMax, wob) {
    var d = '', T = turns * 2 * Math.PI, b = (rMax - 6) / T;
    for (var t = 0; t <= T; t += 0.07) {
      var r = 6 + b * t + Math.sin(t * 2.3) * wob;
      var x = cx + r * Math.cos(t + Math.PI), y = cy + r * Math.sin(t + Math.PI) * 0.97;
      d += (t ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
    }
    return d;
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function ready(img) {
    return new Promise(function (r) {
      if (img.complete && img.naturalWidth) return r(img);
      img.addEventListener('load', function () { r(img); }, { once: true });
      img.addEventListener('error', function () { r(img); }, { once: true });
    });
  }
  function onReady(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }

  /* ---------- page transition ---------- */
  function go(href) {
    var name = nameOf(href);
    if (reduce || !name) { location.href = href; return; }
    var label = name.toUpperCase() + ' \u2735';
    ss('xwVeil', label);
    var v = document.createElement('div');
    v.className = 'xw-veil';
    v.textContent = label;
    document.body.appendChild(v);
    var a = v.animate([{ clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(150% at 50% 50%)' }],
      { duration: 650, easing: 'cubic-bezier(.7,0,.3,1)', fill: 'forwards' });
    a.onfinish = function () { location.href = href; };
  }

  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a');
    if (!a) return;
    var href = a.getAttribute('href') || a.getAttribute('xlink:href');
    var target = a.getAttribute('target');
    if (!href || (target && target !== '_self')) return;
    if (/^(https?:|mailto:|tel:|#|javascript:)/i.test(href)) return;
    if (!/\.html(#.*)?$/i.test(href)) return;
    e.preventDefault();
    closeMenu && closeMenu(true);
    go(href);
  });

  window.addEventListener('pageshow', function (e) {
    if (e.persisted) {
      var vs = document.querySelectorAll('.xw-veil');
      for (var i = 0; i < vs.length; i++) vs[i].remove();
    }
  });

  /* ---------- harmonic circle menu ---------- */
  var closeMenu = null;
  var RATIOS = ['3:2', '4:3', '5:4', '6:5', '9:8', '16:15', '5:3', '8:5', '15:8', '27:16', '45:32', '10:9', '25:24', '2:1', '64:45'];

  function buildMenu() {
    var btn = document.getElementById('menuBtn');
    if (!btn) {
      btn = document.createElement('span');
      btn.id = 'menuBtn';
      btn.textContent = '\u2630';
      btn.style.cssText = 'position:fixed;top:20px;left:20px;font-size:32px;cursor:pointer;z-index:20000';
      document.body.insertBefore(btn, document.body.firstChild);
    }
    btn.setAttribute('role', 'button');
    btn.setAttribute('tabindex', '0');
    btn.setAttribute('aria-label', 'Menu');

    var cur = EXTRA[here] ? EXTRA[here][1] : here;
    var C = 210, R = 150, n = PAGES.length;
    var pos = PAGES.map(function (_, i) {
      var a = -Math.PI / 2 + i * 2 * Math.PI / n;
      return [C + R * Math.cos(a), C + R * Math.sin(a), a];
    });
    var s = '<circle class="rim" cx="' + C + '" cy="' + C + '" r="' + (R + 12) + '"/>' +
            '<circle class="rim" cx="' + C + '" cy="' + C + '" r="' + (R + 16) + '" style="stroke-width:.5"/>';
    var k = 0;
    for (var i = 0; i < n; i++) for (var j = i + 1; j < n; j++) {
      var x1 = pos[i][0], y1 = pos[i][1], x2 = pos[j][0], y2 = pos[j][1];
      var mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      var ang = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
      var a2 = (ang > 90 || ang < -90) ? ang + 180 : ang;
      s += '<line pathLength="1" data-a="' + i + '" data-b="' + j + '" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" style="transition-delay:' + (k * 40) + 'ms"/>';
      s += '<text class="r" data-a="' + i + '" data-b="' + j + '" x="' + mx + '" y="' + (my - 3) + '" text-anchor="middle" transform="rotate(' + a2 + ' ' + mx + ' ' + my + ')">' + RATIOS[k % RATIOS.length] + '</text>';
      k++;
    }
    pos.forEach(function (p, i) {
      var a = p[2], ca = Math.cos(a);
      var lx = C + (R + 36) * ca, ly = C + (R + 36) * Math.sin(a) + 6;
      var anc = Math.abs(ca) < 0.2 ? 'middle' : (ca > 0 ? 'start' : 'end');
      s += '<a href="' + PAGES[i][0] + '" class="node' + (PAGES[i][0] === cur ? ' cur' : '') + '" data-i="' + i + '">' +
           '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="26" fill="transparent"/>' +
           '<rect x="' + (p[0] - 7) + '" y="' + (p[1] - 7) + '" width="14" height="14"/>' +
           '<text x="' + lx + '" y="' + ly + '" text-anchor="' + anc + '">' + PAGES[i][1] + '</text></a>';
    });
    s += '<g class="core" role="button" aria-label="Close menu"><circle cx="' + C + '" cy="' + C + '" r="26" fill="#faf9f6" stroke="#111"/>' +
         '<text class="sp" x="' + C + '" y="' + (C + 10) + '" text-anchor="middle" font-size="30" fill="#111">\u2735</text></g>';

    var wrap = document.createElement('div');
    wrap.className = 'xw-menu';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-label', 'Menu');
    wrap.innerHTML = '<svg viewBox="-120 -10 660 440">' + s + '</svg>';
    document.body.appendChild(wrap);
    var svg = wrap.querySelector('svg');

    function open() {
      wrap.classList.add('show');
      requestAnimationFrame(function () { requestAnimationFrame(function () { svg.classList.add('open'); }); });
      var first = wrap.querySelector('a.node');
      setTimeout(function () { first && first.focus({ preventScroll: true }); }, 50);
    }
    closeMenu = function (keepLines) {
      if (!wrap.classList.contains('show')) return;
      wrap.classList.remove('show');
      if (!keepLines) svg.classList.remove('open');
      else setTimeout(function () { svg.classList.remove('open'); }, 700);
      svg.classList.remove('focus');
    };
    btn.addEventListener('click', function () { wrap.classList.contains('show') ? closeMenu() : open(); });
    btn.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    wrap.querySelector('.core').addEventListener('click', function () { closeMenu(); btn.focus && btn.focus(); });
    wrap.addEventListener('click', function (e) { if (e.target === wrap) closeMenu(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

    var nodes = wrap.querySelectorAll('.node');
    Array.prototype.forEach.call(nodes, function (nd) {
      var i = nd.getAttribute('data-i');
      function hot() {
        svg.classList.add('focus');
        nd.classList.add('hot');
        Array.prototype.forEach.call(svg.querySelectorAll('[data-a="' + i + '"],[data-b="' + i + '"]'), function (e) { e.classList.add('hot'); });
      }
      function cool() {
        svg.classList.remove('focus');
        Array.prototype.forEach.call(svg.querySelectorAll('.hot'), function (e) { e.classList.remove('hot'); });
      }
      nd.addEventListener('mouseenter', hot);
      nd.addEventListener('focus', hot);
      nd.addEventListener('mouseleave', cool);
      nd.addEventListener('blur', cool);
    });
  }

  /* ---------- 1-bit dither engine ---------- */
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(function (v) { return (v + 0.5) / 16; });

  function Dz(canvas, W, H2, opts) {
    opts = opts || {};
    canvas.width = W; canvas.height = H2;
    this.c = canvas; this.W = W; this.H = H2;
    this.x = canvas.getContext('2d');
    this.img = this.x.createImageData(W, H2);
    this.ink = opts.ink || [17, 17, 17];
    this.paper = opts.paper || [255, 255, 255, 255];
    this.contrast = opts.contrast || 1.25;
    this.cur = new Float32Array(W * H2).fill(1);
    this.rowN = new Float32Array(H2);
    this.oc = document.createElement('canvas');
    this.oc.width = W; this.oc.height = H2;
    this.ox = this.oc.getContext('2d', { willReadFrequently: true });
  }
  /* grey levels of an image, cover-fitted; throws if the image is cross-origin */
  Dz.prototype.gray = function (img) {
    var W = this.W, H2 = this.H, ox = this.ox;
    var iw = img.naturalWidth || W, ih = img.naturalHeight || H2;
    var s = Math.max(W / iw, H2 / ih), w = iw * s, h = ih * s;
    ox.fillStyle = '#fff'; ox.fillRect(0, 0, W, H2);
    ox.drawImage(img, (W - w) / 2, (H2 - h) / 2, w, h);
    var d = ox.getImageData(0, 0, W, H2).data, g = new Float32Array(W * H2), k = this.contrast;
    for (var i = 0; i < W * H2; i++) {
      var v = (d[i * 4] * 0.299 + d[i * 4 + 1] * 0.587 + d[i * 4 + 2] * 0.114) / 255;
      g[i] = (v - 0.5) * k + 0.5;
    }
    return g;
  };
  Dz.prototype.draw = function (A, B, p) {
    var W = this.W, H2 = this.H, px = this.img.data, ink = this.ink, pa = this.paper, rowN = this.rowN;
    for (var y = 0; y < H2; y++) {
      var m = Math.max(0, Math.min(1, p * 1.8 - rowN[y] * 0.8));
      var glitch = m > 0 && m < 1, sh = glitch ? ((Math.random() * 28 - 14) | 0) : 0;
      for (var x = 0; x < W; x++) {
        var sx = glitch ? Math.min(W - 1, Math.max(0, x + sh)) : x;
        var v = glitch ? (Math.random() < 0.5 ? A[y * W + sx] : B[y * W + sx]) : (m >= 1 ? B[y * W + x] : A[y * W + x]);
        var on = v < BAYER[(y & 3) * 4 + (x & 3)], i = (y * W + x) * 4;
        if (on) { px[i] = ink[0]; px[i + 1] = ink[1]; px[i + 2] = ink[2]; px[i + 3] = 255; }
        else { px[i] = pa[0]; px[i + 1] = pa[1]; px[i + 2] = pa[2]; px[i + 3] = pa[3]; }
      }
    }
    this.x.putImageData(this.img, 0, 0);
  };
  Dz.prototype.set = function (g) { this.cur = g; this.draw(g, g, 1); };
  Dz.prototype.to = function (g, dur) {
    var self = this, A = this.cur, t0 = performance.now();
    for (var i = 0; i < this.H; i++) this.rowN[i] = Math.random();
    return new Promise(function (res) {
      function step(t) {
        var p = reduce ? 1 : Math.min(1, (t - t0) / (dur || 1200));
        self.draw(A, g, p);
        if (p < 1) requestAnimationFrame(step); else { self.cur = g; res(); }
      }
      requestAnimationFrame(step);
    });
  };

  /* ---------- spiral loader ---------- */
  function loader() {
    if (!needLoader) return Promise.resolve();
    return new Promise(function (resolve) {
      onReady(function () {
        var L = document.createElement('div');
        L.className = 'xw-loader';
        L.innerHTML = '<svg viewBox="0 0 400 400" aria-hidden="true"><defs><filter id="xwPencil" x="-5%" y="-5%" width="110%" height="110%">' +
          '<feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="4" result="n"/>' +
          '<feDisplacementMap in="SourceGraphic" in2="n" scale="3.5"/></filter></defs>' +
          '<path filter="url(#xwPencil)" pathLength="1" d="' + spiralD(200, 205, 2.75, 172, 2.5) + '"/></svg>';
        document.body.appendChild(L);
        var svg = L.querySelector('svg'), path = L.querySelector('path');
        path.style.strokeDasharray = 1;
        path.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 1800, easing: 'cubic-bezier(.55,.1,.3,1)', fill: 'forwards' });
        svg.animate([{ transform: 'rotate(-40deg) scale(.9)' }, { transform: 'none' }], { duration: 2100, easing: 'cubic-bezier(.2,.8,.2,1)' });
        setTimeout(function () {
          var btn = document.getElementById('menuBtn');
          var r = svg.getBoundingClientRect();
          var b = btn ? btn.getBoundingClientRect() : { left: 20, top: 20, width: 30, height: 30 };
          var dx = b.left + b.width / 2 - (r.left + r.width / 2);
          var dy = b.top + b.height / 2 - (r.top + r.height / 2);
          var sc = 30 / r.width;
          H.classList.remove('xw-loading');
          L.style.background = 'transparent';
          var a = svg.animate([{ transform: 'none', opacity: 1 },
                               { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(-200deg) scale(' + sc + ')', opacity: 0 }],
            { duration: 900, easing: 'cubic-bezier(.7,0,.25,1)', fill: 'forwards' });
          a.onfinish = function () { L.remove(); ss('xwLoaded', '1'); resolve(); };
        }, 2200);
      });
    });
  }

  /* ---------- distorted ASCII name ----------
     The name is drawn into a hidden mask, then every frame:
       · warped by slow flow noise (liquid / melting)
       · eroded by a second noise (pitted like worn asphalt)
       · contours drawn with / | \ - , inside filled with @#%8
       · drips run down from the letters, a vertical smear band drifts
         across, and ~~~ lines leak sideways (1-bit automaton look)
       · the pointer twists the letters around it                       */
  function hash3(x, y, z) {
    var h = (x * 374761393 + y * 668265263 + z * 1274126177) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vnoise(x, y, z) {
    var xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
    var xf = x - xi, yf = y - yi, zf = z - zi;
    var u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
    function L(a, b, t) { return a + (b - a) * t; }
    return L(
      L(L(hash3(xi, yi, zi), hash3(xi + 1, yi, zi), u), L(hash3(xi, yi + 1, zi), hash3(xi + 1, yi + 1, zi), u), v),
      L(L(hash3(xi, yi, zi + 1), hash3(xi + 1, yi, zi + 1), u), L(hash3(xi, yi + 1, zi + 1), hash3(xi + 1, yi + 1, zi + 1), u), v),
      w);
  }

  function asciiName(pre, words) {
    if (!pre) return;
    var cols = 0, rows = 0, MW = 0, MH = 0, mask = null, V = null, cw = 6, fs = 10;
    var mx = -1, my = -1, tmx = -1, tmy = -1, userMoved = 0;
    var FILL = '@#%8&$@#';

    function maskAt(x, y) {
      var X = Math.round(x * 2), Y = Math.round(y * 2);
      if (X < 0 || Y < 0 || X >= MW || Y >= MH) return 0;
      return mask[Y * MW + X];
    }

    function build() {
      fs = innerWidth < 700 ? 7 : innerWidth < 1200 ? 9 : 10;
      pre.style.fontSize = fs + 'px';
      var probe = document.createElement('span');
      probe.textContent = 'MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM';
      pre.textContent = '';
      pre.appendChild(probe);
      cw = probe.getBoundingClientRect().width / 50 || fs * 0.6;
      pre.textContent = '';
      cols = Math.floor(innerWidth / cw);
      pre.style.paddingLeft = ((innerWidth - cols * cw) / 2) + 'px';
      var lines = words || (innerWidth < innerHeight ? ['XINGDI', 'WANG'] : ['XINGDI WANG']);
      rows = Math.max(12, Math.floor(innerHeight * 0.86 / fs));   // the name block covers ~80% of the screen
      MW = cols * 2; MH = rows * 2;
      var c = document.createElement('canvas');
      c.width = MW; c.height = MH;
      var x = c.getContext('2d', { willReadFrequently: true });
      x.fillStyle = '#fff'; x.strokeStyle = '#fff'; x.lineJoin = 'round';
      var fam = (getComputedStyle(pre).getPropertyValue('--xw-ascii-font') || '').trim() || 'serif';
      var top = MH * 0.02, area = MH * 0.82, band = area / lines.length;   // bottom strip is left for drips
      lines.forEach(function (t, li) {
        x.setTransform(1, 0, 0, 1, 0, 0);
        x.font = '700 100px ' + fam;
        var m = x.measureText(t);
        var Lb = m.actualBoundingBoxLeft || 0, R = m.actualBoundingBoxRight || m.width;
        var A = m.actualBoundingBoxAscent || 72, D = m.actualBoundingBoxDescent || 0;
        var sx = MW * 0.94 / (Lb + R), sy = band * 0.94 / (A + D);
        x.setTransform(sx, 0, 0, sy, (MW - (Lb + R) * sx) / 2 + Lb * sx, top + li * band + (band - (A + D) * sy) / 2 + A * sy);
        x.fillText(t, 0, 0);
        x.lineWidth = 5;
        x.strokeText(t, 0, 0);
      });
      var d = x.getImageData(0, 0, MW, MH).data;
      mask = new Float32Array(MW * MH);
      for (var i = 0; i < MW * MH; i++) mask[i] = d[i * 4 + 3] / 255;
      V = new Float32Array(cols * rows);
    }

    function frame(t) {
      var T = reduce ? 3 : t / 1000;
      if (performance.now() - userMoved > 2500) { tmx = -1; }
      mx = tmx < 0 ? -1 : (mx < 0 ? tmx : mx + (tmx - mx) * 0.15);
      my = tmy;
      var ampX = Math.max(3, cols * 0.045), ampY = Math.max(1.5, rows * 0.09);
      var R = 0.22, r, c, k;

      /* 1. warp + erode into V */
      for (r = 0; r < rows; r++) {
        for (c = 0; c < cols; c++) {
          var nx = c * 0.03, ny = r * 0.06, z = T * 0.13;
          var wx = (vnoise(nx, ny, z) - 0.5) * 2, wy = (vnoise(nx + 5.2, ny + 1.3, z) - 0.5) * 2;
          var ox = wx * ampX, oy = wy * ampY;
          if (mx >= 0) {                       // twist around the pointer
            var px = (c / cols - mx), py = (r / rows - my) * (rows * fs) / (cols * cw);
            var dd = Math.sqrt(px * px + py * py);
            if (dd < R) {
              var a = (1 - dd / R) * (1 - dd / R) * 2.2, ca = Math.cos(a), sa = Math.sin(a);
              var qx = c - mx * cols, qy = r - my * rows;
              ox += (qx * ca - qy * sa) - qx;
              oy += (qx * sa + qy * ca) - qy;
            }
          }
          var v = maskAt(c + ox, r + oy);
          var e = vnoise(c * 0.2, r * 0.42, 7.7 + T * 0.04);
          v -= (e - 0.38) * 1.1;
          V[r * cols + c] = v;
        }
      }

      /* 2. characters: contours, fill, dust */
      var grid = new Array(rows), bottom = new Int16Array(cols).fill(-1), top = new Int16Array(cols).fill(-1);
      for (r = 0; r < rows; r++) {
        var line = new Array(cols);
        for (c = 0; c < cols; c++) {
          k = r * cols + c;
          var val = V[k], ch = ' ';
          if (val > 0.5) {
            var gx = (c < cols - 1 ? V[k + 1] : 0) - (c > 0 ? V[k - 1] : 0);
            var gy = (r < rows - 1 ? V[k + cols] : 0) - (r > 0 ? V[k - cols] : 0);
            var g = Math.abs(gx) + Math.abs(gy);
            if (g > 0.55) {
              var ang = Math.atan2(gy, gx * 0.55);           // direction across the edge
              var o = ((ang + Math.PI) / (Math.PI / 4)) | 0;   // 8 sectors → contour char
              ch = '|\\-/|\\-/'[o & 7];
            } else {
              ch = FILL[(hash3(c, r, (T * 2) | 0) * FILL.length) | 0];
            }
            if (top[c] < 0) top[c] = r;
            bottom[c] = r;
          } else if (val > 0.32) {
            ch = hash3(c, r, 3) < 0.5 ? '.' : ':';
          }
          line[c] = ch;
        }
        grid[r] = line;
      }

      if (!reduce) {
        /* 3. drips — melting down from the lowest point of each column */
        for (c = 0; c < cols; c++) {
          if (bottom[c] < 0) continue;
          var gate = vnoise(c * 0.33, 3.3, T * 0.18);
          if (gate < 0.58) continue;
          var len = Math.floor((gate - 0.58) / 0.42 * (rows - bottom[c]) * 1.4);
          for (var j = 1; j <= len && bottom[c] + j < rows; j++) {
            var f = j / len;
            grid[bottom[c] + j][c] = f < 0.7 ? '|' : f < 0.92 ? ':' : (j === len ? 'o' : '.');
          }
        }
        /* 4. vertical smear band (pixel-sorted columns) */
        if (vnoise(1.7, 2.9, T * 0.09) > 0.45) {
          var bc = cols * (0.5 + 0.42 * Math.sin(T * 0.11)), bw = Math.max(4, cols * 0.07);
          for (c = Math.max(0, (bc - bw) | 0); c < Math.min(cols, (bc + bw) | 0); c++) {
            if (top[c] < 0) continue;
            for (r = top[c]; r < Math.min(rows, bottom[c] + 3); r++) grid[r][c] = ((r + c) & 1) ? '|' : '!';
          }
        }
        /* 5. ~~~ lines leaking sideways */
        for (r = 0; r < rows; r++) {
          var lg = vnoise(r * 0.5, 9.1, T * 0.16);
          if (lg < 0.7) continue;
          var row = grid[r], L = -1, Rr = -1;
          for (c = 0; c < cols; c++) if (row[c] !== ' ') { if (L < 0) L = c; Rr = c; }
          if (L < 0) continue;
          var toRight = hash3(r, 5, 1) < 0.5, ln = Math.floor((lg - 0.7) / 0.3 * cols);
          for (j = 1; j <= ln; j++) {
            c = toRight ? Rr + j : L - j;
            if (c < 0 || c >= cols) break;
            row[c] = (j % 3 === 0) ? '-' : '~';
          }
        }
      }

      /* 6. occasional row slips */
      var out = '';
      for (r = 0; r < rows; r++) {
        var str = grid[r].join('');
        if (!reduce) {
          var sg = vnoise(r * 0.9, 4.4, T * 0.5);
          if (sg > 0.8) {
            var sh = Math.round((sg - 0.8) * 40) * (hash3(r, (T * 4) | 0, 2) < 0.5 ? -1 : 1);
            str = sh > 0 ? (new Array(sh + 1).join(' ') + str).slice(0, cols) : (str + new Array(-sh + 1).join(' ')).slice(-sh);
          }
        }
        out += str + '\n';
      }
      pre.textContent = out;
    }

    var fam0 = (getComputedStyle(pre).getPropertyValue('--xw-ascii-font') || '').trim();
    var fontP = (document.fonts && document.fonts.load && fam0) ? document.fonts.load('100px ' + fam0) : Promise.resolve();
    fontP.catch(function () {}).then(function () {
      build();
      frame(performance.now());
      if (reduce) return;
      var last = 0;
      (function loop(t) {
        if (!document.hidden && t - last > 85) { last = t; frame(t); }
        requestAnimationFrame(loop);
      })(0);
      addEventListener('pointermove', function (e) {
        var rc = pre.getBoundingClientRect();
        tmx = e.clientX / innerWidth;
        tmy = (e.clientY - rc.top) / rc.height;
        userMoved = performance.now();
      });
      var rt;
      addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { build(); frame(performance.now()); }, 150); });
    });
  }

  /* ---------- home carousel: glitch through dots between photos ---------- */
  function homeCarousel(car, interval) {
    if (!car) return;
    var imgs = car.querySelectorAll('img');
    if (imgs.length < 2) return;
    interval = interval || 5000;
    var i = 0;
    for (var a = 0; a < imgs.length; a++) if (imgs[a].classList.contains('active')) i = a;
    var cv = document.createElement('canvas');
    cv.className = 'xw-hc';
    cv.setAttribute('aria-hidden', 'true');
    car.appendChild(cv);

    function plain() {
      imgs[i].classList.remove('active');
      i = (i + 1) % imgs.length;
      imgs[i].classList.add('active');
    }
    function cycle() {
      var A = imgs[i], B = imgs[(i + 1) % imgs.length];
      Promise.all([ready(A), ready(B)]).then(function () {
        if (reduce || document.hidden) { plain(); return setTimeout(cycle, interval); }
        var W = 300, Hh = Math.max(120, Math.round(300 * innerHeight / innerWidth));
        var dz = new Dz(cv, W, Hh), gA, gB;
        try { gA = dz.gray(A); gB = dz.gray(B); }
        catch (e) { plain(); return setTimeout(cycle, interval); }
        dz.set(gA);
        cv.classList.remove('out');
        cv.style.opacity = 1;
        wait(260).then(function () { return dz.to(gB, 1300); }).then(function () {
          plain();
          return wait(120);
        }).then(function () {
          cv.classList.add('out');
          cv.style.opacity = 0;
          setTimeout(cycle, interval);
        });
      });
    }
    setTimeout(cycle, interval);
  }

  /* ---------- images develop from dots when scrolled into view ---------- */
  function ditherReveal(selector) {
    if (reduce || !('IntersectionObserver' in window)) return;
    var imgs = Array.prototype.slice.call(document.querySelectorAll(selector));
    imgs.forEach(function (img) { img.classList.add('xw-pre', 'xw-fade'); });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        reveal(en.target);
      });
    }, { threshold: 0.2 });
    imgs.forEach(function (img) { io.observe(img); });

    function reveal(img) {
      ready(img).then(function () {
        var host = img.offsetParent;
        var w = img.offsetWidth, h = img.offsetHeight;
        if (!host || !w || !h) { img.classList.remove('xw-pre'); return; }
        var cv = document.createElement('canvas');
        cv.className = 'xw-dz';
        cv.setAttribute('aria-hidden', 'true');
        cv.style.left = img.offsetLeft + 'px';
        cv.style.top = img.offsetTop + 'px';
        cv.style.width = w + 'px';
        cv.style.height = h + 'px';
        var W = Math.min(220, Math.max(80, Math.round(w / 3)));
        var dz = new Dz(cv, W, Math.max(40, Math.round(W * h / w)));
        var g;
        try { g = dz.gray(img); } catch (e) { img.classList.remove('xw-pre'); return; }
        dz.set(dz.cur);
        host.appendChild(cv);
        img.style.transition = 'none';
        img.classList.remove('xw-pre');
        dz.to(g, 1100).then(function () { return wait(250); }).then(function () {
          img.style.transition = '';
          cv.style.opacity = 0;
          setTimeout(function () { cv.remove(); }, 700);
        });
      });
    }
  }

  /* ---------- photography: dots at rest, colour on hover ---------- */
  function ditherCarousel(car) {
    if (reduce) return null;
    var cv = document.createElement('canvas');
    cv.className = 'xw-dzc';
    cv.setAttribute('aria-hidden', 'true');
    car.appendChild(cv);
    var dz = null, visible = false, pending = null, broken = false;
    function make() {
      var r = car.getBoundingClientRect();
      var W = 260, Hh = Math.max(60, Math.round(W * (r.height || 162) / (r.width || 260)));
      dz = new Dz(cv, W, Hh);
    }
    function show(img, instant) {
      if (broken) return;
      if (!visible) { pending = img; return; }
      ready(img).then(function () {
        if (!dz) make();
        var g;
        try { g = dz.gray(img); } catch (e) { broken = true; cv.remove(); return; }
        if (instant) dz.set(g); else dz.to(g, 700);
      });
    }
    var io = new IntersectionObserver(function (en) {
      visible = en[0].isIntersecting;
      if (visible && pending) { var p = pending; pending = null; show(p, true); }
    }, { rootMargin: '100px' });
    io.observe(car);
    car.addEventListener('click', function () { car.classList.toggle('xw-show'); });
    var act = car.querySelector('img.active') || car.querySelector('img');
    if (act) pending = act;
    return { show: show };
  }

  /* ---------- graphic score (music) ---------- */
  function score(stage, list) {
    if (!stage || !list) return;
    var arts = Array.prototype.slice.call(list.querySelectorAll('.track'));
    if (!arts.length) return;
    var data = arts.map(function (a) {
      var m = ((a.querySelector('.track-date') || {}).textContent || '').match(/(\d{4})-(\d{2})-(\d{2})/);
      return {
        a: a,
        title: ((a.querySelector('.track-title') || {}).textContent || '').trim(),
        d: m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : Date.now()
      };
    }).sort(function (x, y) { return x.d - y.d; });
    var y0 = new Date(data[0].d).getUTCFullYear(), y1 = new Date(data[data.length - 1].d).getUTCFullYear() + 1;
    var t0 = Date.UTC(y0, 0, 1), t1 = Date.UTC(y1, 0, 1);
    function X(t) { return 5 + 80 * (t - t0) / (t1 - t0); }

    stage.classList.add('xw-score');
    stage.style.height = (64 + data.length * 70 + 14) + 'px';
    var ruler = document.createElement('div');
    ruler.className = 'ruler';
    for (var y = y0; y <= y1; y++) {
      var sp = document.createElement('span');
      sp.style.left = X(Date.UTC(y, 0, 1)) + '%';
      sp.textContent = y;
      ruler.appendChild(sp);
    }
    stage.appendChild(ruler);

    function rnd(seed) { return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }
    function glyph(seed, kind) {
      var r = rnd(seed), d = '', x;
      if (kind === 0) for (x = 0; x < 200; x += 4) { var h = 6 + r() * 26; d += 'M' + x + ' ' + (20 - h / 2) + 'L' + (x + 2) + ' ' + (20 + h / 2); }
      else if (kind === 1) for (x = 0; x < 200; x += 7) { d += 'M' + x + ' 20L' + (x + 3) + ' ' + (8 + r() * 8) + 'L' + (x + 6) + ' 20'; if (r() < 0.3) d += 'M' + (x + 2) + ' ' + (30 + r() * 6) + 'h3'; }
      else for (x = 0; x < 200; x += 3) { d += (x ? 'L' : 'M') + x + ' ' + (20 + Math.sin(x * 0.12) * 12 * r()).toFixed(1); }
      return d;
    }

    var blks = data.map(function (t, i) {
      var lane = document.createElement('div');
      lane.className = 'lane';
      lane.style.top = (58 + i * 70) + 'px';
      var b = document.createElement('button');
      b.className = 'blk';
      b.type = 'button';
      var left = X(t.d);
      t.left = left; t.w = Math.min(15, 99 - left);
      b.style.left = left + '%';
      b.style.width = t.w + '%';
      var tt = document.createElement('span');
      tt.className = 'tt';
      tt.textContent = t.title;
      b.appendChild(tt);
      b.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden="true"><path d="' + glyph(7 + i * 31, i % 3) + '"/></svg>');
      b.setAttribute('aria-label', t.title);
      b.addEventListener('click', function () { pxp = (t.left + t.w / 2) / 100; user = performance.now(); select(i, true); });
      lane.appendChild(b);
      stage.appendChild(lane);
      return b;
    });

    var ph = document.createElement('div');
    ph.className = 'ph';
    var lab = document.createElement('b');
    ph.appendChild(lab);
    stage.appendChild(ph);

    list.classList.add('xw-detail');
    var current = -1;
    function select(i, scroll) {
      if (i === current && !scroll) return;
      current = i;
      data.forEach(function (t, k) { t.a.classList.toggle('sel', k === i); blks[k].classList.toggle('sel', k === i); });
      if (scroll && data[i].a.getBoundingClientRect().top > innerHeight - 80) data[i].a.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    select(data.length - 1, false);

    var pxp = 0.03, user = 0;
    stage.addEventListener('pointermove', function (e) {
      var r = stage.getBoundingClientRect();
      pxp = (e.clientX - r.left) / r.width;
      user = performance.now();
    });
    (function loop(t) {
      if (t - user > 2000 && !reduce) { pxp += 0.0011; if (pxp > 1) pxp = 0; }
      var pct = Math.max(0, Math.min(1, pxp)) * 100;
      ph.style.left = pct + '%';
      var tm = t0 + (pct - 5) / 80 * (t1 - t0), dt = new Date(Math.max(t0, Math.min(t1, tm)));
      lab.textContent = dt.getUTCFullYear() + '.' + ('0' + (dt.getUTCMonth() + 1)).slice(-2);
      lab.style.left = pct > 80 ? 'auto' : '8px';
      lab.style.right = pct > 80 ? '8px' : 'auto';
      var hit = -1;
      data.forEach(function (d, k) {
        var on = pct >= d.left && pct <= d.left + d.w;
        blks[k].classList.toggle('on', on);
        if (on) hit = k;
      });
      if (hit >= 0) select(hit, false);   // the details below follow the playhead
      requestAnimationFrame(loop);
    })(0);
  }

  /* ---------- tarot cards ---------- */
  var ICONS = {
    hydra: '<svg viewBox="0 0 100 110"><path d="M50 105V55"/><path d="M50 58C40 40 28 34 14 30M50 58C42 34 36 20 30 8M50 58C50 36 50 22 50 6M50 58C58 34 64 20 70 8M50 58C60 40 72 34 86 30M50 70C38 66 26 70 16 62M50 70C62 66 74 70 84 62"/><circle cx="50" cy="90" r="6"/></svg>',
    wave: '<svg viewBox="0 0 100 110"><path d="M6 40C16 10 26 10 36 40S56 70 66 40 86 10 94 40"/><path d="M6 75C10 60 14 90 18 75S26 55 30 75 38 95 42 75 50 50 54 75 62 100 66 75 74 55 78 75 86 92 94 75"/></svg>',
    sun: '<svg viewBox="0 0 100 110"><circle cx="50" cy="52" r="20"/><path d="M50 8v14M50 82v14M6 52h14M80 52h14M19 21l10 10M71 73l10 10M81 21L71 31M29 73L19 83"/></svg>',
    spiral: '<svg viewBox="0 0 100 110"><path d="' + spiralD(50, 55, 2.3, 38, 0.8) + '"/></svg>'
  };
  function tarot(stage, items, hint) {
    if (!stage || !items || !items.length) return;
    stage.classList.add('xw-tarot');
    var hint0 = hint ? hint.textContent : '';
    items.forEach(function (src) { src.classList.add('xw-locked'); });
    function reveal(src) {
      if (!src.classList.contains('xw-locked')) return;
      src.classList.remove('xw-locked');
      src.classList.add('xw-unlocked');
      setTimeout(function () {
        if (src.getBoundingClientRect().top > innerHeight * 0.75)
          src.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      }, reduce ? 0 : 750);
    }
    var back = '<svg viewBox="0 0 100 166" aria-hidden="true"><text x="50" y="20" text-anchor="middle" fill="#f2f0ea" font-size="9">\u2605 \u00b0 \u2729 . \u00b0</text>' +
      '<path d="' + spiralD(50, 83, 2.4, 34, 0.6) + '" fill="none" stroke="#f2f0ea" stroke-width="5" stroke-linecap="round"/>' +
      '<text x="50" y="156" text-anchor="middle" fill="#f2f0ea" font-size="9">\u00b0 . \u2729 \u00b0 \u2605</text></svg>';
    var els = items.map(function (src) {
      var ds = src.dataset, sealed = ds.sealed !== undefined;
      var el = document.createElement('div');
      el.className = 'xw-cd';
      el.tabIndex = 0;
      el.setAttribute('role', 'button');
      el.setAttribute('aria-label', (ds.title || '') + (sealed ? ' (coming soon)' : ''));
      var inner = document.createElement('div');
      inner.className = 'in';
      inner.innerHTML = '<div class="b">' + back + '</div>' + (sealed ? '' :
        '<div class="f"><div class="fr"><span class="n"></span>' + (ICONS[ds.icon] || ICONS.spiral) + '<span class="t"><span class="tn"></span><span class="k"></span></span></div></div>');
      if (!sealed) {
        inner.querySelector('.n').textContent = ds.card || '';
        inner.querySelector('.tn').textContent = ds.title || '';
        inner.querySelector('.k').textContent = ds.kind || '';
      }
      el.appendChild(inner);
      function act() {
        if (sealed) {
          el.animate([{ rotate: '0deg' }, { rotate: '4deg' }, { rotate: '-4deg' }, { rotate: '0deg' }], { duration: 420 });
          if (hint) { hint.textContent = (ds.title || 'this card') + ' \u2014 still sealed'; clearTimeout(el._h); el._h = setTimeout(function () { hint.textContent = hint0; }, 2200); }
          return;
        }
        if (!el.classList.contains('flip')) { el.classList.add('flip'); reveal(src); return; }
        if (ds.href) go(ds.href);
        else src.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      }
      el.addEventListener('click', act);
      el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } });
      stage.appendChild(el);
      return el;
    });
    function stack() {
      els.forEach(function (e, i) {
        e.style.transitionDelay = '0ms';
        e.style.zIndex = i;
        e.style.transform = 'translate(' + (Math.random() * 8 - 4) + 'px,' + (Math.random() * 8 - 4) + 'px) rotate(' + (Math.random() * 10 - 5) + 'deg)';
      });
    }
    function deal() {
      var w = els[0].offsetWidth, gap = w * 1.15;
      els.forEach(function (e, i) {
        var o = i - (els.length - 1) / 2;
        e.style.transitionDelay = (i * 120) + 'ms';
        e.style.transform = 'translate(' + (o * gap) + 'px,' + (Math.abs(o) * 8) + 'px) rotate(' + (o * 6) + 'deg)';
      });
    }
    stack();
    setTimeout(deal, reduce ? 0 : 900);
    var rt;
    addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(deal, 150); });
  }

  /* ---------- red reading line ---------- */
  function readLine(captionSel) {
    var line = document.createElement('div');
    line.className = 'xw-read';
    line.setAttribute('aria-hidden', 'true');
    var lab = document.createElement('b');
    line.appendChild(lab);
    document.body.appendChild(line);
    var caps = captionSel ? Array.prototype.slice.call(document.querySelectorAll(captionSel)) : [];
    function upd() {
      var max = document.documentElement.scrollHeight - innerHeight;
      var p = max > 0 ? Math.min(1, scrollY / max) : 0;
      line.style.height = (p * innerHeight) + 'px';
      var txt = '';
      for (var i = 0; i < caps.length; i++) if (caps[i].getBoundingClientRect().top < innerHeight * 0.6) txt = caps[i].textContent.trim();
      lab.textContent = txt;
    }
    addEventListener('scroll', upd, { passive: true });
    addEventListener('resize', upd);
    upd();
  }

  onReady(buildMenu);

  window.XW = {
    reduce: reduce, go: go, spiralD: spiralD, Dz: Dz,
    loader: loader, asciiName: asciiName, homeCarousel: homeCarousel,
    ditherReveal: ditherReveal, ditherCarousel: ditherCarousel,
    score: score, tarot: tarot, readLine: readLine
  };
})();
