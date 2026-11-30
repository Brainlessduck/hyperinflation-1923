/* Hyperinflation 1923: Preisschild, Folio, Grafiken, Quiz. Die Engine (scrollcraft.js) liefert nur Reveal und Pin. */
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
    var t0 = null;
    (function step(t) {
      if (t0 === null) t0 = t;
      var k = clamp((t - t0) / ms);
      fn(from + (to - from) * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(step); else if (done) done();
    })(performance.now());
  }

  /* ---------- Preisschild + Folio ---------- */
  var tag = $('.tag'), tN = $('[data-t-n]'), tU = $('[data-t-u]'), tD = $('[data-t-d]');
  var tagVal = 0.8, tagTween = 0;
  function tagText(v) {
    if (v < 1000) return [fmt(v, v < 10 ? 2 : 0), 'Mark'];
    if (v < 1e6) return [fmt(v), 'Mark'];
    if (v < 1e9) return [fmt(v / 1e6, v < 1e7 ? 1 : 0), 'Millionen Mark'];
    return [fmt(v / 1e9, 0), 'Milliarden Mark'];
  }
  function showTag(v) { var t = tagText(v); tN.textContent = t[0]; tU.textContent = t[1]; }
  function setTag(target) {
    if (Math.abs(Math.log(target / tagVal)) < 1e-9) return;
    var id = ++tagTween, a = Math.log(tagVal), b = Math.log(target);
    tween(a, b, 700, function (x) { if (id === tagTween) { tagVal = Math.exp(x); showTag(tagVal); } }, function () { tagVal = target; showTag(target); });
  }
  var chapters = $$('[data-chapter]'), activeCh = null;
  function updateChapter() {
    var cur = chapters[0];
    chapters.forEach(function (c) { if (c.getBoundingClientRect().top <= vh() * 0.4) cur = c; });
    if (cur === activeCh) return;
    activeCh = cur;
    document.body.classList.toggle('dark', cur.id === 'k7' || cur.classList.contains('peak-text'));
    var no = cur.dataset.chapter === '0' ? '' : cur.dataset.chapter;
    $$('[data-f-no]').forEach(function (e) { e.textContent = no; });
    $$('[data-f-title]').forEach(function (e) { e.textContent = cur.dataset.title; });
    $$('[data-f-date]').forEach(function (e) { e.textContent = cur.dataset.date || ''; });
    var pr = cur.dataset.price;
    if (!pr || pr === 'hide') { tag.classList.add('hide'); return; }
    tag.classList.remove('hide');
    if (pr === 'rm') {
      tagTween++; tN.textContent = '1'; tU.textContent = 'Rentenmark'; tD.textContent = '= 1 Billion Papiermark';
      tagVal = 1;
      return;
    }
    tD.textContent = cur.dataset.pdate || '';
    if (tU.textContent === 'Rentenmark') { tagVal = 0.8; showTag(tagVal); }
    setTag(parseFloat(pr));
  }

  /* ---------- Hoehepunkt: Brotpreis explodiert ---------- */
  var peak = $('#k7'), big = $('[data-big]'), leads = $$('.peak-lead span'), months = $$('.peak-months span'), endEl = $('[data-end]');
  var anchors = [[0, 1.5e6], [0.38, 1.74e8], [0.8, 2.01e11], [1, 2.01e11]];
  function peakValue(p) {
    for (var i = 1; i < anchors.length; i++) {
      if (p <= anchors[i][0]) {
        var a = anchors[i - 1], b = anchors[i], k = (p - a[0]) / (b[0] - a[0]);
        return Math.pow(10, Math.log10(a[1]) + (Math.log10(b[1]) - Math.log10(a[1])) * k);
      }
    }
    return anchors[anchors.length - 1][1];
  }
  function sig3(v) { var f = Math.pow(10, Math.max(Math.floor(Math.log10(v)) - 2, 0)); return Math.round(v / f) * f; }
  function updatePeak() {
    var r = peak.getBoundingClientRect();
    var p = clamp(-r.top / Math.max(1, r.height - vh()));
    big.textContent = fmt(sig3(peakValue(p)));
    var idx = p < 0.3 ? 0 : p < 0.62 ? 1 : 2;
    leads.forEach(function (s, i) { s.classList.toggle('on', i === idx); });
    months.forEach(function (s, i) { s.classList.toggle('on', i <= idx); });
    endEl.classList.toggle('on', p > 0.9);
  }

  /* ---------- Grafiken ---------- */
  function figP(f) {
    var r = f.getBoundingClientRect();
    return clamp((vh() * 0.92 - r.top) / (r.height + vh() * 0.3));
  }
  var charts = {};

  charts.money = {
    init: function (f) {
      var svg = $('svg', f); f._svg = svg;
      el('text', { x: 20, y: 22, 'font-size': 15, 'font-weight': 700 }, svg).textContent = '10 Brote (immer gleich viele)';
      for (var i = 0; i < 10; i++) {
        var g = el('g', {}, svg);
        el('ellipse', { cx: 50 + i * 55, cy: 58, rx: 25, ry: 16, fill: '#a9824f', stroke: '#2a2420', 'stroke-width': 2 }, g);
        el('path', { d: 'M' + (36 + i * 55) + ' 56 q10 -7 20 0 M' + (44 + i * 55) + ' 63 q8 -5 14 0', fill: 'none', stroke: '#2a2420', 'stroke-width': 1.5 }, g);
      }
      el('text', { x: 20, y: 112, 'font-size': 15, 'font-weight': 700 }, svg).textContent = 'Geld im Umlauf';
      f._bills = el('g', {}, svg); f._m = -1;
    },
    update: function (f, p) {
      var m = 1 + Math.min(3, Math.floor(p * 4));
      if (m === f._m) return; f._m = m;
      f._bills.textContent = '';
      for (var i = 0; i < 8 * m; i++) {
        var x = 28 + (i % 8) * 70, y = 124 + Math.floor(i / 8) * 31;
        el('rect', { x: x, y: y, width: 60, height: 25, fill: '#8f8a6c', stroke: '#2a2420', 'stroke-width': 1.5 }, f._bills);
        el('circle', { cx: x + 30, cy: y + 12.5, r: 7, fill: 'none', stroke: '#2a2420', 'stroke-width': 1.2 }, f._bills);
      }
      $('[data-m]', f).textContent = '×' + m;
      $('[data-pr]', f).textContent = m + (m === 1 ? ' Mark' : ' Mark');
    }
  };

  charts.timeline = {
    init: function (f) { f._li = $$('.tl li', f); f._tl = $('.tl', f); },
    update: function (f, p) {
      var n = f._li.length;
      f._tl.style.setProperty('--p', clamp(p * 1.15).toFixed(3));
      f._li.forEach(function (li, i) { li.classList.toggle('seen', (i + 0.5) / n <= p * 1.15 + 0.03); });
    }
  };

  var DOLLAR = [[0, 45, '45 Mark'], [5, 75], [7, 270], [11, 1807, '1.807'], [16, 47670], [17, 1e5, '100.000'], [18, 1e6, '1 Million'], [22, 4.2e12, '4,2 Billionen']];
  charts.dollar = {
    init: function (f) {
      var svg = $('svg', f), X = function (i) { return 78 + i * (505 / 22); }, Y = function (v) { return 270 - (Math.log10(v) - 1) * (250 / 12); };
      [[2, '100'], [4, '10.000'], [6, '1 Mio.'], [8, '100 Mio.'], [10, '10 Mrd.'], [12, '1 Billion']].forEach(function (g) {
        var y = Y(Math.pow(10, g[0]));
        el('line', { x1: 78, x2: 585, y1: y, y2: y, stroke: '#2a2420', 'stroke-opacity': .25 }, svg);
        el('text', { x: 72, y: y + 4, 'text-anchor': 'end' }, svg).textContent = g[1];
      });
      [[0, 'Jan. 1922'], [12, 'Jan. 1923'], [22, 'Nov. 1923']].forEach(function (t) {
        el('text', { x: X(t[0]), y: 296, 'text-anchor': t[0] === 22 ? 'end' : t[0] === 0 ? 'start' : 'middle' }, svg).textContent = t[1];
      });
      var d = DOLLAR.map(function (q, i) { return (i ? 'L' : 'M') + X(q[0]).toFixed(1) + ' ' + Y(q[1]).toFixed(1); }).join(' ');
      var path = el('path', { d: d, fill: 'none', stroke: '#7a2e1f', 'stroke-width': 4, 'stroke-linejoin': 'round' }, svg);
      f._len = path.getTotalLength(); path.style.strokeDasharray = f._len; path.style.strokeDashoffset = f._len; f._path = path;
      f._pts = DOLLAR.map(function (q) {
        var g = el('g', { opacity: 0 }, svg), x = X(q[0]), y = Y(q[1]);
        el('circle', { cx: x, cy: y, r: 5, fill: '#2a2420' }, g);
        if (q[2]) {
          var first = q[0] === 0, t = el('text', { x: first ? x + 9 : x - 9, y: first ? y - 9 : y - 4, 'text-anchor': first ? 'start' : 'end', 'font-weight': 700 }, g);
          t.textContent = q[2];
        }
        return { g: g, f: q[0] / 22 };
      });
    },
    update: function (f, p) {
      var k = clamp(p / 0.85);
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
        var t = el('text', { x: 0, y: 70, 'text-anchor': 'middle', 'font-weight': 700, 'font-size': 13, fill: '#f1ebe0', style: 'fill:#f1ebe0' }, g);
        t.textContent = i ? 'Gewinner' : 'Verlierer';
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
    init: function (f) { f._out = $('[data-saving]', f); f._done = false; },
    update: function (f, p) {
      if (f._done || p < 0.25) return; f._done = true;
      var a = Math.log(1250), b = Math.log(1000 / 201e9);
      tween(a, b, 2400, function (x) {
        var v = Math.exp(x), dec = v >= 100 ? 0 : v >= 1 ? 1 : Math.min(9, Math.ceil(-Math.log10(v)) + 1);
        f._out.textContent = fmt(v, dec) + (v >= 1.5 ? ' Brote' : ' Brot');
      }, function () { f._out.textContent = '0,000000005 Brot'; });
    }
  };

  var onceOn = { stack: 1, prices: 1, notes: 1, bars: 1, countries: 1, cut: 1 };
  Object.keys(onceOn).forEach(function (k) {
    charts[k] = { init: function () {}, update: function (f, p) { if (p > 0.1) f.classList.add('on'); } };
  });

  var figs = $$('[data-chart]');
  figs.forEach(function (f) { var c = charts[f.dataset.chart]; if (c) c.init(f); });

  /* ---------- Scroll-Schleife ---------- */
  var ticking = false;
  function frame() {
    ticking = false;
    updateChapter();
    updatePeak();
    figs.forEach(function (f) {
      var r = f.getBoundingClientRect();
      if (r.bottom < -vh() * 0.3 || r.top > vh() * 1.2) { if (!f._seen) return; }
      var c = charts[f.dataset.chart]; if (c) { f._seen = true; c.update(f, figP(f)); }
    });
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  window.addEventListener('scroll', req, { passive: true });
  window.addEventListener('resize', req);
  showTag(0.8);
  frame();

  /* ---------- Quiz ---------- */
  var Q = [
    { q: 'Was bedeutet Inflation?', o: ['Die Preise steigen, und das Geld ist weniger wert.', 'Die Preise sinken, und das Geld ist mehr wert.', 'Die Regierung senkt die Steuern.', 'Es gibt weniger Geld im Umlauf.'], a: 0, e: 'Inflation heißt: Das allgemeine Preisniveau steigt, das Geld verliert an Wert.' },
    { q: 'Wann besetzten französische und belgische Truppen das Ruhrgebiet?', o: ['August 1914', 'November 1918', '11. Januar 1923', '15. November 1923'], a: 2, e: 'Am 11. Januar 1923 marschierten sie ein, weil Reparationen ausstanden. Die Regierung rief zum passiven Widerstand auf.' },
    { q: 'Wie viel kostete ein Brot im November 1923 laut Bundestag?', o: ['250 Mark', '69.000 Mark', '174 Millionen Mark', '201 Milliarden Mark'], a: 3, e: 'Im Januar 1923 waren es noch 250 Mark. Im November 201 Milliarden Mark.' },
    { q: 'Wie viele Mark kostete ein US-Dollar im November 1923?', o: ['4,2 Billionen Mark', '45 Mark', '100.000 Mark', '4,2 Millionen Mark'], a: 0, e: 'Anfang 1922 waren es noch 45 Mark. Im November 1923 rund 4,2 Billionen.' },
    { q: 'Warum druckte die Regierung 1923 immer mehr Geld?', o: ['Weil es zu wenig Münzen gab.', 'Unter anderem, um die Löhne der streikenden Ruhr-Arbeiter zu bezahlen.', 'Weil die Bürger mehr Geld forderten.', 'Um Gold zu kaufen.'], a: 1, e: 'Der passive Widerstand im Ruhrgebiet wurde mit gedrucktem Geld bezahlt. Das trieb die Inflation an.' },
    { q: 'Wer gehörte zu den Gewinnern der Inflation?', o: ['Sparer', 'Rentner', 'Menschen mit Schulden und der Staat', 'Kriegsversehrte'], a: 2, e: 'Schuldner zahlten mit wertlosem Geld zurück. Der Staat wurde seine Kriegsschulden fast ganz los.' },
    { q: 'Wer trug den größten Schaden?', o: ['Sparer, Rentner und Arbeiter', 'Die Besitzer großer Fabriken', 'Der Staat', 'Die Bauern'], a: 0, e: 'Wer Geld auf dem Konto hatte oder ein festes Einkommen, verlor am meisten.' },
    { q: 'Was beendete die Hyperinflation, und wann?', o: ['Die D-Mark, 1948', 'Die Rentenmark, 15. November 1923', 'Der Euro, 2002', 'Die Reichsmark, 1914'], a: 1, e: 'Am 15. November 1923 wurde die Rentenmark eingeführt. Die Reichsmark folgte im Oktober 1924.' },
    { q: 'Wie viele Papiermark entsprachen einer Rentenmark?', o: ['Zehn', 'Tausend', 'Eine Million', 'Eine Billion'], a: 3, e: 'Eine Rentenmark war eine Billion Papiermark (12 Nullen). Ein Dollar kostete 4,20 Rentenmark.' },
    { q: 'Wie viel waren die Kriegsschulden des Staates (154 Milliarden Mark) nach der Umstellung noch wert?', o: ['15,4 Pfennige', '15,4 Millionen Mark', '154 Millionen Mark', '15,4 Milliarden Mark'], a: 0, e: 'Nur noch 15,4 Pfennige. Der Staat war der größte Gewinner.' }
  ];
  Q.forEach(function (x, i) { console.assert(x.a >= 0 && x.a < x.o.length && x.o.length >= 3, 'Quiz-Frage ' + (i + 1) + ' ungueltig'); });

  var quiz = $('#quiz');
  if (quiz) {
    var qi = 0, score = 0;
    var h = function (tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; };
    var render = function () {
      quiz.textContent = '';
      if (qi >= Q.length) {
        var res = Q.length - 0;
        var msg = score === res ? 'Perfekt! Du bist ein Inflations-Profi.' : score >= 7 ? 'Sehr gut! Du hast fast alles verstanden.' : score >= 4 ? 'Ordentlich! Scrolle noch einmal durch die Kapitel, dann klappt es besser.' : 'Das war noch nicht so gut. Scrolle noch einmal nach oben und versuche es erneut.';
        quiz.appendChild(h('p', 'q-meta', 'Ergebnis'));
        quiz.appendChild(h('div', 'q-score', score + ' von ' + res));
        quiz.appendChild(h('p', '', msg));
        var again = h('button', 'btn', 'Nochmal spielen');
        again.type = 'button';
        again.onclick = function () { qi = 0; score = 0; render(); };
        quiz.appendChild(again);
        return;
      }
      var q = Q[qi];
      var meta = h('div', 'q-meta'); meta.appendChild(h('span', '', 'Frage ' + (qi + 1) + ' von ' + Q.length)); meta.appendChild(h('span', '', 'Punkte: ' + score));
      quiz.appendChild(meta);
      var bar = h('div', 'q-bar'), fill = h('i'); fill.style.width = (qi / Q.length * 100) + '%'; bar.appendChild(fill); quiz.appendChild(bar);
      quiz.appendChild(h('p', 'q-text', q.q));
      var ul = h('ul', 'q-opts'), fb = h('p', 'q-fb'); fb.setAttribute('aria-live', 'polite');
      var btns = q.o.map(function (txt, i) {
        var li = h('li'), b = h('button', '', txt); b.type = 'button';
        b.onclick = function () {
          btns.forEach(function (x, j) { x.disabled = true; if (j === q.a) x.classList.add('right'); });
          if (i === q.a) { score++; fb.textContent = 'Richtig! ' + q.e; } else { b.classList.add('wrong'); fb.textContent = 'Leider falsch. ' + q.e; }
          var next = h('button', 'btn', qi === Q.length - 1 ? 'Ergebnis ansehen' : 'Weiter'); next.type = 'button';
          next.onclick = function () { qi++; render(); };
          quiz.appendChild(next); next.focus({ preventScroll: true });
        };
        li.appendChild(b); ul.appendChild(li); return b;
      });
      quiz.appendChild(ul); quiz.appendChild(fb);
    };
    render();
  }

  /* ---------- Engine (Reveal + Pin) ---------- */
  try { if (window.ScrollCraft) window.ScrollCraft.mount(document.body); } catch (e) { console.error(e); }
})();
