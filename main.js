/* Hyperinflation 1923: Brotpreis-Leiste, Kopfzeile, Grafiken, Monats-Wahl (Kap. 7), Quiz.
   Alle Animationen laufen beim Scrollen vor UND zurück oder starten bei jedem erneuten Betreten neu. */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var vh = function () { return window.innerHeight; };
  var clamp = function (x, a, b) { return Math.max(a === undefined ? 0 : a, Math.min(b === undefined ? 1 : b, x)); };
  var fmt = function (n, dec) { return n.toLocaleString('de-DE', { minimumFractionDigits: dec || 0, maximumFractionDigits: dec || 0 }); };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function el(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function tween(from, to, ms, fn, done) {
    var t0 = null, id = {};
    (function step(t) {
      if (id.stop) return;
      if (t0 === null) t0 = t;
      var k = clamp((t - t0) / ms);
      fn(from + (to - from) * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(step); else if (done) done();
    })(performance.now());
    return id;
  }
  // Fortschritt 0..1, solange die Oberkante der Grafik von 90 % auf 35 % der Fensterhoehe wandert
  function figP(f) { return clamp((vh() * 0.9 - f.getBoundingClientRect().top) / (vh() * 0.55)); }

  /* ---------- Brotpreis-Leiste + Kopfzeile ---------- */
  var tag = $('.tag'), tN = $('[data-t-n]'), tU = $('[data-t-u]'), tD = $('[data-t-d]');
  function tagText(v) {
    if (v < 1000) return [fmt(v, v < 10 ? 2 : 0), 'Mark'];
    if (v < 1e6) return [fmt(v), 'Mark'];
    if (v < 1e9) return [fmt(v / 1e6, v < 1e7 ? 1 : 0), 'Millionen Mark'];
    return [fmt(v / 1e9, 0), 'Milliarden Mark'];
  }
  function setTag(n, u, d) {
    var changed = tN.textContent !== n || tU.textContent !== u;
    tN.textContent = n; tU.textContent = u; tD.textContent = d || '';
    if (changed) { tag.classList.remove('swap'); void tag.offsetWidth; tag.classList.add('swap'); }
  }
  var chapters = $$('[data-chapter]'), activeCh = null;
  function updateChapter() {
    var cur = chapters[0];
    chapters.forEach(function (c) { if (c.getBoundingClientRect().top <= vh() * 0.4) cur = c; });
    if (cur === activeCh) return;
    activeCh = cur;
    document.body.classList.toggle('dark', cur.id === 'k7' || cur.classList.contains('peak-text'));
    $$('[data-f-no]').forEach(function (e) { e.textContent = Number(cur.dataset.chapter) + 1; });
    $$('[data-f-title]').forEach(function (e) { e.textContent = cur.dataset.title; });
    var pr = cur.dataset.price;
    if (!pr || pr === 'hide') { tag.classList.add('hide'); return; }
    tag.classList.remove('hide');
    if (pr === 'rm') { setTag('1', 'Rentenmark', cur.dataset.pdate); return; }
    var t = tagText(parseFloat(pr));
    setTag(t[0], t[1], cur.dataset.pdate);
  }

  /* ---------- Kapitel 7: Monat anklicken ---------- */
  var pk = $('#k7');
  var peakApi = null;
  if (pk) {
    var big = $('[data-big]', pk), digits = $('[data-digits]', pk), cap = $('[data-cap]', pk), stamp = $('[data-end]', pk), mbtn = $$('[data-m]', pk);
    var MONTHS = [
      { v: 1.5e6, t: 'September 1923: Du gehst in die Bäckerei. Ein Brot kostet:' },
      { v: 1.74e8, t: 'Oktober 1923: Der Preis hat sich in einem Monat mehr als verhundertfacht. Jetzt kostet ein Brot:' },
      { v: 2.01e11, t: 'November 1923: Noch einmal mehr als das Tausendfache. Jetzt kostet ein Brot:' }
    ];
    var shown = MONTHS[0].v, twn = null;
    var sig3 = function (v) { var f = Math.pow(10, Math.max(Math.floor(Math.log10(v)) - 2, 0)); return Math.round(v / f) * f; };
    // Schriftgroesse so waehlen, dass die laengste Zahl (November) ganz ins Fenster passt
    var fitBig = function () {
      var keep = digits.textContent;
      digits.textContent = fmt(MONTHS[2].v);
      big.style.fontSize = '100px';
      var avail = big.parentNode.clientWidth;
      big.style.fontSize = Math.min(220, 100 * avail / big.scrollWidth * 0.98) + 'px';
      digits.textContent = keep;
    };
    var pick = function (i, instant) {
      mbtn.forEach(function (b, j) { b.classList.toggle('on', j === i); b.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
      cap.textContent = MONTHS[i].t;
      stamp.classList.toggle('on', i === 2);
      if (twn) twn.stop = true;
      var to = MONTHS[i].v;
      if (instant) { shown = to; digits.textContent = fmt(sig3(to)); return; }
      twn = tween(Math.log(shown), Math.log(to), 800, function (x) { shown = Math.exp(x); digits.textContent = fmt(sig3(shown)); }, function () {
        shown = to; digits.textContent = fmt(sig3(to)); big.classList.remove('pop'); void big.offsetWidth; big.classList.add('pop');
      });
    };
    mbtn.forEach(function (b) { b.addEventListener('click', function () { pick(Number(b.dataset.m)); }); });
    fitBig(); window.addEventListener('resize', fitBig);
    peakApi = {
      enter: function () { shown = 1e5; pick(0); },
      leave: function () { pick(0, true); }
    };
    var pio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) peakApi.enter(); else peakApi.leave(); }); }, { threshold: 0.35 });
    pio.observe(pk);
  }

  /* ---------- Grafiken ---------- */
  var charts = {};

  charts.money = {
    init: function (f) {
      var svg = $('svg', f);
      el('text', { x: 20, y: 22, 'font-size': 15, 'font-weight': 700 }, svg).textContent = '10 Brote (immer gleich viele)';
      for (var i = 0; i < 10; i++) {
        var g = el('g', {}, svg);
        el('ellipse', { cx: 50 + i * 55, cy: 58, rx: 25, ry: 16, fill: '#a9824f', stroke: '#2a2420', 'stroke-width': 2 }, g);
        el('path', { d: 'M' + (36 + i * 55) + ' 56 q10 -7 20 0 M' + (44 + i * 55) + ' 63 q8 -5 14 0', fill: 'none', stroke: '#2a2420', 'stroke-width': 1.5 }, g);
      }
      el('text', { x: 20, y: 112, 'font-size': 15, 'font-weight': 700 }, svg).textContent = 'Geld im Umlauf';
      f._bills = [];
      for (var n = 0; n < 32; n++) {
        var x = 28 + (n % 8) * 70, y = 124 + Math.floor(n / 8) * 31;
        var b = el('g', { 'class': 'bill', style: 'opacity:0;transform:translateY(10px)' }, svg);
        el('rect', { x: x, y: y, width: 60, height: 25, fill: '#8f8a6c', stroke: '#2a2420', 'stroke-width': 1.5 }, b);
        el('circle', { cx: x + 30, cy: y + 12.5, r: 7, fill: 'none', stroke: '#2a2420', 'stroke-width': 1.2 }, b);
        f._bills.push(b);
      }
      f._n = -1;
    },
    update: function (f, p) {
      var n = Math.round(p * 32);
      if (n === f._n) return; f._n = n;
      f._bills.forEach(function (b, i) { b.style.opacity = i < n ? 1 : 0; b.style.transform = i < n ? 'none' : 'translateY(10px)'; });
      var m = Math.max(1, Math.ceil(n / 8));
      $('[data-m]', f).textContent = '×' + m;
      $('[data-pr]', f).textContent = m + ' Mark';
    }
  };

  charts.timeline = {
    init: function (f) { f._li = $$('.tl li', f); $('.tl', f).classList.add('live'); },
    update: function (f) {
      f._li.forEach(function (li) { li.classList.toggle('seen', li.getBoundingClientRect().top < vh() * 0.88); });
    },
    perRow: true
  };

  var DOLLAR = [[0, 45, 'Jan. 1922: 45 Mark'], [5, 75], [7, 270], [11, 1807, 'Dez. 1922: 1.807 Mark'], [16, 47670], [17, 1e5, 'Jun. 1923: 100.000 Mark'], [18, 1e6, 'Jul. 1923: 1 Million Mark'], [22, 4.2e12, 'Nov. 1923: 4,2 Billionen Mark']];
  charts.dollar = {
    init: function (f) {
      var svg = $('svg', f), X = function (i) { return 84 + i * (500 / 22); }, Y = function (v) { return 260 - (Math.log10(v) - 1) * (240 / 12); };
      [[2, '100'], [4, '10.000'], [6, '1 Mio.'], [8, '100 Mio.'], [10, '10 Mrd.'], [12, '1 Billion']].forEach(function (g) {
        var y = Y(Math.pow(10, g[0]));
        el('line', { x1: 84, x2: 584, y1: y, y2: y, stroke: '#2a2420', 'stroke-opacity': .25 }, svg);
        el('text', { x: 78, y: y + 4, 'text-anchor': 'end' }, svg).textContent = g[1];
      });
      var MON = ['Jan.', 'Apr.', 'Jul.', 'Okt.'];
      for (var i = 0; i <= 22; i += 3) {
        el('line', { x1: X(i), x2: X(i), y1: 260, y2: 266, stroke: '#2a2420' }, svg);
        el('text', { x: X(i), y: 281, 'text-anchor': 'middle' }, svg).textContent = MON[(i / 3) % 4];
      }
      el('text', { x: X(0), y: 301, 'text-anchor': 'start', 'font-weight': 700 }, svg).textContent = '1922';
      el('text', { x: X(12), y: 301, 'text-anchor': 'start', 'font-weight': 700 }, svg).textContent = '1923';
      var d = DOLLAR.map(function (q, i) { return (i ? 'L' : 'M') + X(q[0]).toFixed(1) + ' ' + Y(q[1]).toFixed(1); }).join(' ');
      var path = el('path', { d: d, fill: 'none', stroke: '#7a2e1f', 'stroke-width': 4, 'stroke-linejoin': 'round' }, svg);
      f._len = path.getTotalLength(); path.style.strokeDasharray = f._len; path.style.strokeDashoffset = f._len; f._path = path;
      f._pts = DOLLAR.map(function (q) {
        var g = el('g', { opacity: 0 }, svg), x = X(q[0]), y = Y(q[1]);
        el('circle', { cx: x, cy: y, r: 5, fill: '#2a2420' }, g);
        if (q[2]) {
          var first = q[0] === 0, t = el('text', { x: first ? x + 9 : x - 9, y: first ? y - 9 : y - 5, 'text-anchor': first ? 'start' : 'end', 'font-weight': 700 }, g);
          t.textContent = q[2];
        }
        return { g: g, f: q[0] / 22 };
      });
    },
    update: function (f, p) {
      var k = clamp(p / 0.9);
      f._path.style.strokeDashoffset = f._len * (1 - k);
      f._pts.forEach(function (o) { o.g.setAttribute('opacity', k >= o.f - 0.01 ? 1 : 0); });
    }
  };

  charts.scale = {
    init: function (f) {
      var svg = $('svg', f);
      el('rect', { x: 120, y: 235, width: 160, height: 10, fill: '#2a2420' }, svg);
      el('rect', { x: 194, y: 68, width: 12, height: 170, fill: '#2a2420' }, svg);
      f._beam = el('line', { x1: 70, y1: 70, x2: 330, y2: 70, stroke: '#2a2420', 'stroke-width': 8, 'stroke-linecap': 'round' }, svg);
      el('circle', { cx: 200, cy: 70, r: 9, fill: '#7a2e1f' }, svg);
      f._L = el('g', {}, svg); f._R = el('g', {}, svg);
      [f._L, f._R].forEach(function (g, i) {
        el('line', { x1: 0, y1: 0, x2: -38, y2: 55, stroke: '#2a2420', 'stroke-width': 2 }, g);
        el('line', { x1: 0, y1: 0, x2: 38, y2: 55, stroke: '#2a2420', 'stroke-width': 2 }, g);
        el('path', { d: 'M-48 55 h96 l-10 18 h-76 z', fill: i ? '#8f8a6c' : '#7a2e1f', stroke: '#2a2420', 'stroke-width': 2 }, g);
        var t = el('text', { x: 0, y: 70, 'text-anchor': 'middle', 'font-weight': 700, 'font-size': 13, style: 'fill:#f1ebe0' }, g);
        t.textContent = i ? 'Gewinn' : 'Verlust';
      });
    },
    update: function (f, p) {
      var th = (clamp(p / 0.8) * 13) * Math.PI / 180, c = Math.cos(th) * 130, s = Math.sin(th) * 130;
      f._beam.setAttribute('x1', 200 - c); f._beam.setAttribute('y1', 70 + s);
      f._beam.setAttribute('x2', 200 + c); f._beam.setAttribute('y2', 70 - s);
      f._L.setAttribute('transform', 'translate(' + (200 - c) + ' ' + (70 + s) + ')');
      f._R.setAttribute('transform', 'translate(' + (200 + c) + ' ' + (70 - s) + ')');
    }
  };

  charts.saving = {
    init: function (f) { f._out = $('[data-saving]', f); },
    enter: function (f) {
      if (f._tw) f._tw.stop = true;
      f._tw = tween(Math.log(1250), Math.log(1000 / 201e9), 2400, function (x) {
        var v = Math.exp(x), dec = v >= 100 ? 0 : v >= 1 ? 1 : Math.min(9, Math.ceil(-Math.log10(v)) + 1);
        f._out.textContent = fmt(v, dec) + (v >= 1.5 ? ' Brote' : ' Brot');
      }, function () { f._out.textContent = '0,000000005 Brot'; });
    },
    leave: function (f) { if (f._tw) f._tw.stop = true; f._out.textContent = '0,000000005 Brot'; }
  };

  // Rein per CSS gesteuert: .on setzen = ausfahren, entfernen = zuklappen (startet beim erneuten Betreten neu)
  ['stack', 'bars', 'countries', 'cut'].forEach(function (k) { charts[k] = { init: function () {}, css: true }; });
  var scrolled = ['money', 'dollar', 'scale', 'timeline'];

  var figs = $$('[data-chart]');
  figs.forEach(function (f) {
    var c = charts[f.dataset.chart]; if (!c) return;
    c.init(f);
    f.classList.add('pre');
  });
  var fio = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var f = e.target, c = charts[f.dataset.chart];
      f.classList.toggle('on', e.isIntersecting);
      if (e.isIntersecting && c.enter) c.enter(f);
      if (!e.isIntersecting && c.leave) c.leave(f);
    });
  }, { threshold: 0.2 });
  figs.forEach(function (f) { if (charts[f.dataset.chart]) fio.observe(f); });

  /* ---------- Scroll-Schleife ---------- */
  var ticking = false;
  function frame() {
    ticking = false;
    updateChapter();
    figs.forEach(function (f) {
      if (scrolled.indexOf(f.dataset.chart) < 0) return;
      var r = f.getBoundingClientRect();
      if (r.bottom < -vh() * 0.2 || r.top > vh() * 1.2) return;
      var c = charts[f.dataset.chart];
      c.update(f, c.perRow ? 0 : figP(f));
    });
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  window.addEventListener('scroll', req, { passive: true });
  window.addEventListener('resize', req);
  frame();

  // Fehlende Bilder: Kasten ausblenden statt Luecke lassen
  $$('figure img').forEach(function (img) {
    var hide = function () { var f = img.closest('figure'); if (f) f.classList.add('missing'); };
    if (img.complete && !img.naturalWidth) hide(); else img.addEventListener('error', hide);
  });
  // Drucken: alles im Endzustand zeigen
  window.addEventListener('beforeprint', function () {
    figs.forEach(function (f) { f.classList.add('on'); $$('.tl li', f).forEach(function (li) { li.classList.add('seen'); }); });
    stamp && stamp.classList.add('on');
  });

  /* ---------- Quiz ---------- */
  var Q = QUIZ;
  var quiz = $('#quiz');
  if (quiz) {
    var qi = 0, answers = [];
    var h = function (tagName, cls, txt) { var e = document.createElement(tagName); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; };
    var score = function () { return quizScore(answers); };
    var btn = function (txt, cls, fn) { var b = h('button', 'btn' + (cls ? ' ' + cls : ''), txt); b.type = 'button'; b.onclick = fn; return b; };
    var started = false;
    // nach jedem Neuaufbau: Fokus auf den Anfang des Quiz (Tastatur) und Quiz im Bild halten (nach dem langen Rueckblick)
    var settle = function () {
      var t = $('.q-text', quiz) || $('.q-score', quiz);
      t.tabIndex = -1;
      if (started) { t.focus({ preventScroll: true }); if (quiz.getBoundingClientRect().top < 0) quiz.scrollIntoView({ block: 'start' }); }
      started = true;
    };
    var renderEnd = function () {
      var s = score();
      var msg = s === Q.length ? 'Perfekt! Du bist ein Inflations-Profi.' : s >= 7 ? 'Sehr gut! Du hast fast alles verstanden.' : s >= 4 ? 'Ordentlich! Scrolle noch einmal durch die Kapitel, dann klappt es besser.' : 'Das war noch nicht so gut. Scrolle noch einmal nach oben und versuche es erneut.';
      quiz.appendChild(h('p', 'q-meta', 'Ergebnis'));
      quiz.appendChild(h('div', 'q-score', s + ' von ' + Q.length));
      quiz.appendChild(h('p', '', msg));
      quiz.appendChild(h('h3', 'rev-h', 'Rückblick: Was war richtig, was falsch?'));
      var ol = h('ol', 'rev');
      Q.forEach(function (q, i) {
        var ok = answers[i] === q.a, li = h('li', ok ? 'ok' : 'bad');
        li.appendChild(h('b', '', (ok ? 'Richtig: ' : 'Falsch: ') + q.q));
        li.appendChild(h('span', '', 'Deine Antwort: ' + q.o[answers[i]]));
        if (!ok) li.appendChild(h('span', '', 'Richtig wäre: ' + q.o[q.a]));
        li.appendChild(h('span', 'why', q.e));
        ol.appendChild(li);
      });
      quiz.appendChild(ol);
      var nav = h('div', 'q-nav');
      nav.appendChild(btn('Zurück zur letzten Frage', 'alt', function () { qi = Q.length - 1; render(); }));
      nav.appendChild(btn('Nochmal spielen', '', function () { qi = 0; answers = []; render(); }));
      quiz.appendChild(nav);
      quiz.appendChild(h('p', 'ai-note', 'Dieses Quiz wurde mit KI gemacht.'));
    };
    var render = function () {
      quiz.textContent = '';
      if (qi >= Q.length) { renderEnd(); settle(); return; }
      var q = Q[qi], done = answers[qi] !== undefined;
      var meta = h('div', 'q-meta'); meta.appendChild(h('span', '', 'Frage ' + (qi + 1) + ' von ' + Q.length)); meta.appendChild(h('span', '', 'Punkte: ' + score()));
      quiz.appendChild(meta);
      var bar = h('div', 'q-bar'), fill = h('i'); fill.style.width = (qi / Q.length * 100) + '%'; bar.appendChild(fill); quiz.appendChild(bar);
      quiz.appendChild(h('p', 'q-text', q.q));
      var ul = h('ul', 'q-opts'), fb = h('p', 'q-fb'); fb.setAttribute('aria-live', 'polite');
      var nav = h('div', 'q-nav');
      if (qi > 0) nav.appendChild(btn('Zurück', 'alt', function () { qi--; render(); }));
      var showNext = function () { nav.appendChild(btn(qi === Q.length - 1 ? 'Ergebnis ansehen' : 'Weiter', '', function () { qi++; render(); })); };
      var lock = function (btns) {
        btns.forEach(function (x, j) { x.disabled = true; if (j === q.a) x.classList.add('right'); else if (j === answers[qi]) x.classList.add('wrong'); });
        fb.textContent = (answers[qi] === q.a ? 'Richtig! ' : 'Leider falsch. ') + q.e;
      };
      var btns = q.o.map(function (txt, i) {
        var li = h('li'), b = h('button', '', txt); b.type = 'button';
        b.onclick = function () { answers[qi] = i; lock(btns); showNext(); nav.lastChild.focus({ preventScroll: true }); };
        li.appendChild(b); ul.appendChild(li); return b;
      });
      quiz.appendChild(ul); quiz.appendChild(fb); quiz.appendChild(nav);
      if (done) { lock(btns); showNext(); }
      settle();
    };
    render();
  }
})();
