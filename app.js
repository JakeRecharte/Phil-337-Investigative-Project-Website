/* Cal AI investigation — interactions.
   All reader input is inserted with textContent, never innerHTML. */
(function () {
  'use strict';

  var SVGNS = 'http://www.w3.org/2000/svg';
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  function el(tag, attrs, text) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === 'class') n.className = attrs[k]; else n.setAttribute(k, attrs[k]);
    });
    if (text != null) n.textContent = text;
    return n;
  }
  function svg(tag, attrs) {
    var n = document.createElementNS(SVGNS, tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    return n;
  }
  function fmtPct(p) { return (p > 0 ? '+' : p < 0 ? '−' : '') + Math.abs(p).toFixed(1) + '%'; }
  function errorPct(app, ref) { return Math.round(((app - ref) / ref) * 1000) / 10; }

  /* ---------------- Lightbox ---------------- */
  function initLightbox() {
    var dlg = $('#lightbox'), img = $('#lightbox-img');
    if (!dlg || typeof dlg.showModal !== 'function') return; // links still open the image
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a.zoom');
      if (!a) return;
      e.preventDefault();
      var inner = a.querySelector('img');
      img.src = a.getAttribute('href');
      img.alt = inner ? inner.alt : '';
      dlg.showModal();
    });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  }

  /* ---------------- Interaction A: guess the calories ---------------- */
  var LISTED_SOURCE = {
    boba: { text: "It's Boba Time nutrition sheet", href: '#src-bobatime' },
    smoothie: { text: 'nutrition label (screenshot source unknown)', href: '#src-mynetdiary' }
  };
  var PHOTO_ALT = {
    boba: "A brown sugar milk tea from It's Boba Time in a clear cup with an orange logo. No calorie number is shown.",
    smoothie: 'A Costco mango smoothie held up in a clear cup. No calorie number is shown.'
  };

  function initGuess(tests) {
    var game = $('#guess-game');
    if (!game || !tests || tests.length < 2) return;
    var img = $('#guess-img'), cap = $('#guess-caption'), step = $('#guess-step');
    var slider = $('#guess-slider'), out = $('#guess-value');
    var controls = $('#guess-controls'), reveal = $('#guess-reveal'), summary = $('#guess-summary');
    var live = $('#guess-live');
    var idx = 0, guesses = [];
    var MAX = 700;

    slider.addEventListener('input', function () { out.textContent = slider.value; });

    function showDrink(i) {
      idx = i;
      var t = tests[i];
      step.textContent = 'Guess the calories · ' + (i + 1) + ' of ' + tests.length;
      img.src = t.photo; img.alt = PHOTO_ALT[t.id] || t.dish;
      cap.textContent = t.dish + ', ' + t.place;
      slider.value = 400; out.textContent = '400';
      controls.hidden = false; reveal.hidden = true; summary.hidden = true;
      img.parentNode.hidden = false; step.hidden = false;
    }

    function row(name, value, cls) {
      var r = el('div', { class: 'reveal-row' });
      r.appendChild(el('span', { class: 'name' }, name));
      var tr = el('span', { class: 'track ' + cls, 'aria-hidden': 'true' });
      var bar = el('span'); bar.style.setProperty('--w', Math.min(100, (value / MAX) * 100) + '%');
      tr.appendChild(bar); r.appendChild(tr);
      r.appendChild(el('span', { class: 'val' }, String(value)));
      return r;
    }

    function errorLine(t) {
      var wrap = el('div', { class: 'error-callout' });
      var under = t.diff < 0;
      wrap.appendChild(el('b', null, Math.abs(t.diff) + (under ? ' under' : ' over') + ', ' + fmtPct(t.errorPct)));
      wrap.appendChild(el('span', { class: under ? 'tag-under' : 'tag-over' }, under ? 'App undercounted' : 'App overcounted'));
      return wrap;
    }

    function lockIn(guess) {
      var t = tests[idx];
      guesses[idx] = guess;
      controls.hidden = true;
      reveal.textContent = '';
      reveal.appendChild(el('p', { class: 'mono label-quiet' }, 'The reveal · same scale, 0 to 700 kcal'));
      var rows = el('div', { class: 'reveal-rows' });
      rows.appendChild(row('Your guess', guess, 'guess'));
      rows.appendChild(row("Cal AI's estimate", t.app, 'app'));
      rows.appendChild(row('Listed value', t.reference, 'ref'));
      reveal.appendChild(rows);
      reveal.appendChild(errorLine(t));

      var src = LISTED_SOURCE[t.id];
      var note = el('p', { class: 'reveal-note' });
      var off = guess - t.reference;
      note.appendChild(document.createTextNode(
        (off === 0 ? 'Your guess matched the listed value. ' :
          'Your guess was ' + Math.abs(off) + ' ' + (off < 0 ? 'under' : 'over') + ' the listed value. ') +
        'Listed value from the '));
      if (src) { var a = el('a', { href: src.href }, src.text); note.appendChild(a); }
      note.appendChild(document.createTextNode('.'));
      reveal.appendChild(note);

      var media = el('div', { class: 'reveal-media' });
      [[t.scan, "Cal AI's screen: " + t.app + ' calories'], [t.label, 'Nutrition label: ' + t.reference + ' calories']].forEach(function (m) {
        if (!m[0]) return;
        var a = el('a', { class: 'zoom', href: m[0] });
        var im = el('img', { src: m[0], alt: m[1], width: '300', height: '400', loading: 'lazy' });
        a.appendChild(im); media.appendChild(a);
      });
      reveal.appendChild(media);

      var btns = el('div', { class: 'btn-row' });
      var next = el('button', { type: 'button', class: 'btn' }, idx < tests.length - 1 ? 'Next drink' : 'See both results');
      next.addEventListener('click', function () {
        if (idx < tests.length - 1) { showDrink(idx + 1); slider.focus(); } else { showSummary(); }
      });
      btns.appendChild(next);
      reveal.appendChild(btns);
      reveal.hidden = false;
      live.textContent = t.dish + ': Cal AI estimated ' + t.app + ', listed value ' + t.reference +
        '. The app was ' + Math.abs(t.diff) + (t.diff < 0 ? ' under, ' : ' over, ') + fmtPct(t.errorPct) + '. You guessed ' + guess + '.';
      next.focus({ preventScroll: true });
    }

    function showSummary() {
      controls.hidden = true; reveal.hidden = true;
      img.parentNode.hidden = true;
      step.textContent = 'Both results';
      summary.textContent = '';
      var grid = el('div', { class: 'summary-grid' });
      tests.forEach(function (t) {
        var c = el('div', { class: 'summary-card' });
        c.appendChild(el('p', { class: 'dish' }, t.dish));
        c.appendChild(el('p', { class: 'big' }, fmtPct(t.errorPct)));
        c.appendChild(el('p', { class: 'sub' }, Math.abs(t.diff) + (t.diff < 0 ? ' under' : ' over') + ' · app ' + t.app + ' vs ' + t.reference));
        grid.appendChild(c);
      });
      summary.appendChild(grid);
      summary.appendChild(el('p', { class: 'summary-line' }, 'Two drinks, one tester. A starting point, not proof.'));
      var btns = el('div', { class: 'btn-row' });
      var read = el('a', { class: 'btn', href: '#evidence' }, 'Read the investigation');
      var again = el('button', { type: 'button', class: 'btn ghost' }, 'Guess again');
      again.addEventListener('click', function () { guesses = []; showDrink(0); slider.focus(); });
      btns.appendChild(read); btns.appendChild(again);
      summary.appendChild(btns);
      summary.hidden = false;
      var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      $('#guess').scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
      live.textContent = 'Both results. Brown sugar milk tea ' + fmtPct(tests[0].errorPct) + ', mango smoothie ' + fmtPct(tests[1].errorPct) + '. Two drinks, one tester. A starting point, not proof.';
    }

    $('#guess-lock').addEventListener('click', function () { lockIn(parseInt(slider.value, 10)); });
    $('#guess-skip').addEventListener('click', showSummary);
    game.hidden = false;
    showDrink(0);
  }

  /* ---------------- Interaction C: follow your photo ---------------- */
  var VIEW = { x: 0, y: 20, w: 1200, h: 760 };
  var LAYOUT = {
    users:     { x: 110,  y: 390, w: 170, h: 60, shape: 'pill' },
    review:    { x: 380,  y: 170, w: 176, h: 92, shape: 'diamond' },
    photo:     { x: 380,  y: 390, w: 176, h: 92, shape: 'diamond' },
    profile:   { x: 380,  y: 610, w: 176, h: 92, shape: 'diamond' },
    database:  { x: 710,  y: 390, w: 176, h: 80, shape: 'rect' },
    model:     { x: 1090, y: 390, w: 176, h: 80, shape: 'rect' },
    estimate:  { x: 1090, y: 170, w: 176, h: 92, shape: 'diamond' },
    partners:  { x: 1090, y: 590, w: 176, h: 60, shape: 'pill' },
    marketing: { x: 710,  y: 690, w: 176, h: 84, shape: 'rect' },
    public:    { x: 1090, y: 720, w: 176, h: 60, shape: 'pill' }
  };
  var ROUTES = { // waypoints for edges that would otherwise cross the chart
    'estimate>users': [[1090, 50], [110, 50]],
    'marketing>users': [[110, 690]]
  };
  var KIND = { actor: 'Person or group', action: 'Step', system: 'Cal AI system' };
  var TOUR = ['users', 'photo', 'database', 'model', 'estimate', 'users'];

  function clip(node, from, toward, gap) {
    var dx = toward[0] - from[0], dy = toward[1] - from[1];
    if (!dx && !dy) return from;
    var a = node.w / 2 + gap, b = node.h / 2 + gap, t;
    if (node.shape === 'diamond') t = 1 / (Math.abs(dx) / a + Math.abs(dy) / b);
    else t = Math.min(dx ? a / Math.abs(dx) : Infinity, dy ? b / Math.abs(dy) : Infinity);
    return [from[0] + dx * t, from[1] + dy * t];
  }
  function wrapLabel(s, max) {
    var words = s.split(' '), lines = [], cur = '';
    words.forEach(function (w) {
      if ((cur + ' ' + w).trim().length > max && cur) { lines.push(cur); cur = w; } else cur = (cur + ' ' + w).trim();
    });
    if (cur) lines.push(cur);
    return lines;
  }

  function initPipeline(data, sourcesById) {
    var fig = $('#pipeline'), wrap = $('#pipeline-svg-wrap'), panel = $('#pipeline-panel');
    if (!fig || !data) return;
    var nodes = {}; data.nodes.forEach(function (n) { nodes[n.id] = n; });
    var root = svg('svg', { viewBox: VIEW.x + ' ' + VIEW.y + ' ' + VIEW.w + ' ' + VIEW.h, role: 'group', 'aria-label': 'Interactive flow chart of how a meal photo moves through Cal AI. Use Tab to move between steps and Enter to select one.' });
    var defs = svg('defs');
    ['dim', 'on'].forEach(function (k) {
      var m = svg('marker', { id: 'arrow-' + k, viewBox: '0 0 10 10', refX: '9', refY: '5', markerWidth: '7', markerHeight: '7', orient: 'auto-start-reverse' });
      m.appendChild(svg('path', { d: 'M0,0 L10,5 L0,10 z', fill: k === 'on' ? '#ffa94d' : 'rgba(237,237,237,.55)' }));
      defs.appendChild(m);
    });
    root.appendChild(defs);
    var gEdges = svg('g'), gNodes = svg('g'), gLabels = svg('g');
    root.appendChild(gEdges); root.appendChild(gNodes); root.appendChild(gLabels);

    // offsets for parallel / opposite edges between the same pair
    var pairCount = {}, pairSeen = {};
    data.edges.forEach(function (e) { var k = [e.from, e.to].sort().join('|'); pairCount[k] = (pairCount[k] || 0) + 1; });

    var edgeEls = data.edges.map(function (e, i) {
      var A = LAYOUT[e.from], B = LAYOUT[e.to];
      var key = [e.from, e.to].sort().join('|');
      var n = pairCount[key], j = pairSeen[key] = (pairSeen[key] || 0) + 1;
      var off = n > 1 ? (j - (n + 1) / 2) * 24 : 0;
      var pts;
      var route = ROUTES[e.from + '>' + e.to];
      if (route) {
        pts = [[A.x, A.y]].concat(route).concat([[B.x, B.y]]);
      } else {
        var dx = B.x - A.x, dy = B.y - A.y, len = Math.hypot(dx, dy) || 1;
        var px = -dy / len * off, py = dx / len * off;
        // keep the same side regardless of direction
        if (e.from > e.to) { px = -px; py = -py; }
        pts = [[A.x + px, A.y + py], [B.x + px, B.y + py]];
      }
      pts[0] = clip(A, pts[0], pts[1], 4);
      pts[pts.length - 1] = clip(B, pts[pts.length - 1], pts[pts.length - 2], 6);
      var d = 'M' + pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' L');
      var g = svg('g', { class: 'edge' + (/Sold/.test(e.label) ? ' sold' : '') });
      var path = svg('path', { d: d, 'marker-end': 'url(#arrow-dim)' });
      g.appendChild(path);
      gEdges.appendChild(g);

      return { e: e, g: g, path: path, pts: pts };
    });

    // Labels are placed only for highlighted arrows, at the first spot along the
    // arrow that does not cover a box or another label.
    function overlapArea(a, b) {
      var ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
      return ox > 0 && oy > 0 ? ox * oy : 0;
    }
    var nodeBoxes = Object.keys(LAYOUT).map(function (id) {
      var L = LAYOUT[id]; return { x: L.x - L.w / 2 - 6, y: L.y - L.h / 2 - 6, w: L.w + 12, h: L.h + 12 };
    });
    function placeLabels(list) {
      while (gLabels.firstChild) gLabels.removeChild(gLabels.firstChild);
      var placed = [];
      list.forEach(function (x) {
        if (!x.e.label) return;
        var lines = wrapLabel(x.e.label, 16);
        var w = Math.max.apply(null, lines.map(function (l) { return l.length; })) * 6.8 + 18, h = lines.length * 15 + 10;
        var segs = [];
        for (var s = 0; s < x.pts.length - 1; s++) segs.push([x.pts[s], x.pts[s + 1]]);
        segs.sort(function (a, b) { return Math.hypot(b[1][0] - b[0][0], b[1][1] - b[0][1]) - Math.hypot(a[1][0] - a[0][0], a[1][1] - a[0][1]); });
        var best = null, bestScore = Infinity;
        segs.forEach(function (sg) {
          var len = Math.hypot(sg[1][0] - sg[0][0], sg[1][1] - sg[0][1]) || 1;
          var nx = -(sg[1][1] - sg[0][1]) / len, ny = (sg[1][0] - sg[0][0]) / len; // unit normal
          [0, 1, -1, 2, -2, 3, -3].forEach(function (step) {
            var shift = step * (Math.abs(nx) * (w / 2 + 6) + Math.abs(ny) * (h / 2 + 6)) / 1.6;
            [0.5, 0.38, 0.62, 0.26, 0.74, 0.15, 0.85].forEach(function (t) {
              var cx = sg[0][0] + (sg[1][0] - sg[0][0]) * t + nx * shift, cy = sg[0][1] + (sg[1][1] - sg[0][1]) * t + ny * shift;
              var box = { x: cx - w / 2, y: cy - h / 2, w: w, h: h };
              var score = Math.abs(step) * 40 + Math.abs(t - 0.5) * 30;
              nodeBoxes.forEach(function (b) { score += overlapArea(box, b); });
              placed.forEach(function (b) { score += overlapArea(box, b) * 2; });
              if (box.x < VIEW.x || box.y < VIEW.y || box.x + w > VIEW.x + VIEW.w || box.y + h > VIEW.y + VIEW.h) score += 5000;
              if (score < bestScore) { bestScore = score; best = box; }
            });
          });
        });
        placed.push(best);
        var lg = svg('g', { class: 'elabel' });
        lg.appendChild(svg('rect', { x: best.x, y: best.y, width: best.w, height: best.h, rx: 4 }));
        lines.forEach(function (l, k) {
          var t = svg('text', { x: best.x + best.w / 2, y: best.y + 17 + k * 15, 'text-anchor': 'middle' });
          t.textContent = l; lg.appendChild(t);
        });
        gLabels.appendChild(lg);
      });
    }

    var nodeEls = {};
    Object.keys(LAYOUT).forEach(function (id) {
      var n = nodes[id], L = LAYOUT[id];
      if (!n) return;
      var g = svg('g', { class: 'node ' + n.kind, tabindex: '0', role: 'button', 'aria-pressed': 'false', 'aria-label': n.label + '. ' + KIND[n.kind] + '.' });
      var shape;
      if (L.shape === 'diamond') {
        shape = svg('polygon', { class: 'shape', points: [[L.x, L.y - L.h / 2], [L.x + L.w / 2, L.y], [L.x, L.y + L.h / 2], [L.x - L.w / 2, L.y]].map(function (p) { return p.join(','); }).join(' ') });
      } else {
        shape = svg('rect', { class: 'shape', x: L.x - L.w / 2, y: L.y - L.h / 2, width: L.w, height: L.h, rx: L.shape === 'pill' ? L.h / 2 : 3 });
      }
      g.appendChild(shape);
      var lines = wrapLabel(n.label, L.shape === 'diamond' ? 11 : 15);
      lines.forEach(function (l, k) {
        var t = svg('text', { x: L.x, y: L.y + (k - (lines.length - 1) / 2) * 17 + 5, 'text-anchor': 'middle' });
        t.textContent = l; g.appendChild(t);
      });
      g.addEventListener('click', function () { stopTour(); select(id); });
      g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); stopTour(); select(id); } });
      gNodes.appendChild(g);
      nodeEls[id] = g;
    });
    wrap.appendChild(root);

    function clearHi() {
      fig.classList.remove('has-sel');
      placeLabels([]);
      Object.keys(nodeEls).forEach(function (k) { nodeEls[k].classList.remove('on', 'sel'); nodeEls[k].setAttribute('aria-pressed', 'false'); });
      edgeEls.forEach(function (x) { x.g.classList.remove('on'); x.path.setAttribute('marker-end', 'url(#arrow-dim)'); });
    }
    function lightEdge(x) { x.g.classList.add('on'); x.path.setAttribute('marker-end', 'url(#arrow-on)'); gEdges.appendChild(x.g); }

    function sourceLinks(ids, container) {
      if (!ids || !ids.length) return;
      var p = el('p', { class: 'src' });
      p.appendChild(document.createTextNode('Source: '));
      ids.forEach(function (sid, k) {
        if (k) p.appendChild(document.createTextNode('; '));
        p.appendChild(el('a', { href: '#src-' + sid }, sourcesById[sid] ? sourcesById[sid].short : sid));
      });
      container.appendChild(p);
    }
    function connText(x) {
      return nodes[x.e.from].label + ' → ' + nodes[x.e.to].label + (x.e.label ? ': ' + x.e.label : '');
    }

    function select(id) {
      clearHi();
      var n = nodes[id];
      fig.classList.add('has-sel');
      nodeEls[id].classList.add('on', 'sel');
      nodeEls[id].setAttribute('aria-pressed', 'true');
      var conns = edgeEls.filter(function (x) { return x.e.from === id || x.e.to === id; });
      conns.forEach(function (x) { lightEdge(x); nodeEls[x.e.from].classList.add('on'); nodeEls[x.e.to].classList.add('on'); });
      placeLabels(conns);
      panel.textContent = '';
      panel.appendChild(el('p', { class: 'mono label-quiet' }, KIND[n.kind]));
      panel.appendChild(el('h4', null, n.label));
      panel.appendChild(el('p', null, n.detail));
      if (conns.length) {
        panel.appendChild(el('p', { class: 'mono label-quiet' }, 'Connections'));
        var ul = el('ul');
        conns.forEach(function (x) { ul.appendChild(el('li', null, connText(x))); });
        panel.appendChild(ul);
      }
      sourceLinks(n.cite, panel);
    }

    // tour
    var tourStart = $('#tour-start'), tourNext = $('#tour-next'), tourReset = $('#tour-reset');
    var tourIdx = -1;
    function tourStep(i) {
      tourIdx = i;
      clearHi();
      fig.classList.add('has-sel');
      var id = TOUR[i], n = nodes[id];
      for (var k = 0; k <= i; k++) nodeEls[TOUR[k]].classList.add('on');
      nodeEls[id].classList.add('sel');
      var edge = null;
      if (i > 0) {
        edge = edgeEls.filter(function (x) { return x.e.from === TOUR[i - 1] && x.e.to === id; })[0];
        if (edge) { lightEdge(edge); placeLabels([edge]); }
      }
      panel.textContent = '';
      panel.appendChild(el('p', { class: 'mono label-quiet' }, 'Follow the photo · step ' + (i + 1) + ' of ' + TOUR.length));
      if (edge && edge.e.label) panel.appendChild(el('p', { class: 'mono', style: 'color:var(--amber);margin:.2rem 0 .4rem' }, edge.e.label));
      panel.appendChild(el('h4', null, n.label));
      panel.appendChild(el('p', null, i === TOUR.length - 1 ? 'The estimate comes back to the user, and the loop starts again.' : n.detail));
      if (i < TOUR.length - 1) sourceLinks(n.cite, panel);
      tourNext.textContent = i < TOUR.length - 1 ? 'Next step' : 'Start again';
    }
    function stopTour() { tourIdx = -1; tourNext.hidden = true; tourReset.hidden = true; tourStart.hidden = false; }
    tourStart.addEventListener('click', function () { tourStart.hidden = true; tourNext.hidden = false; tourReset.hidden = false; tourStep(0); tourNext.focus(); });
    tourNext.addEventListener('click', function () { tourStep(tourIdx < TOUR.length - 1 ? tourIdx + 1 : 0); });
    tourReset.addEventListener('click', function () {
      stopTour(); clearHi();
      panel.textContent = '';
      panel.appendChild(el('p', { class: 'mono label-quiet' }, 'Select a step'));
      panel.appendChild(el('p', null, 'Choose any box in the chart to see what happens there and which sources back it up.'));
      tourStart.focus();
    });
    $('.pipeline-tools', fig).hidden = false;

    // phones and print: a vertical step list built from the same data
    var list = $('#pipeline-steps');
    list.textContent = '';
    list.classList.add('as-cards');
    ['users', 'photo', 'profile', 'review', 'database', 'model', 'estimate', 'marketing', 'partners', 'public'].forEach(function (id) {
      var n = nodes[id]; if (!n) return;
      var li = el('li', { class: 'step-card' });
      li.appendChild(el('p', { class: 'mono label-quiet' }, KIND[n.kind]));
      li.appendChild(el('h4', null, n.label));
      li.appendChild(el('p', null, n.detail));
      var outs = data.edges.filter(function (e) { return e.from === id; });
      if (outs.length) {
        var ul = el('ul');
        outs.forEach(function (e) { ul.appendChild(el('li', null, '→ ' + nodes[e.to].label + (e.label ? ': ' + e.label : ''))); });
        li.appendChild(ul);
      }
      sourceLinks(n.cite, li);
      list.appendChild(li);
    });
  }

  /* ---------------- Interaction D: memo annotations ---------------- */
  function initAnnotations() {
    // Phones: notes open on tap. Wide screens: notes start open in the right margin,
    // beside the line they explain, and the same buttons hide or show them.
    var wide = window.matchMedia ? window.matchMedia('(min-width: 1024px)') : null;
    var pairs = [];
    $$('.anno').forEach(function (btn) {
      var note = document.getElementById(btn.getAttribute('aria-controls'));
      if (!note) return;
      pairs.push([btn, note]);
      function toggle() {
        var open = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', String(!open));
        note.hidden = open;
        align();
      }
      btn.addEventListener('click', toggle);
      // The trigger is an inline span so its highlight can wrap with the sentence; give it button keys.
      btn.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); toggle(); }
      });
    });
    function align() {
      pairs.forEach(function (pr) {
        var btn = pr[0], note = pr[1];
        var box = note.parentNode.classList.contains('anno-stack') ? note.parentNode : note;
        if (box !== note && box.firstElementChild !== note) return;
        var para = btn.closest('p');
        var y = (wide && wide.matches && para) ? Math.max(0, btn.offsetTop - para.offsetTop) : 0;
        box.style.setProperty('--anno-y', y + 'px');
      });
    }
    function reset() {
      var open = !!(wide && wide.matches);
      pairs.forEach(function (pr) {
        pr[0].setAttribute('aria-expanded', String(open));
        pr[1].hidden = !open;
      });
      align();
    }
    reset();
    if (wide) {
      if (wide.addEventListener) wide.addEventListener('change', reset);
      else if (wide.addListener) wide.addListener(reset);
    }
    window.addEventListener('resize', align);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(align);
  }

  /* ---------------- Top bar: mark the section being read ---------------- */
  function initNavCurrent() {
    var links = $$('.site-nav nav a');
    if (!links.length || !('IntersectionObserver' in window)) return;
    var byId = {};
    links.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
    var sections = Object.keys(byId).map(function (id) { return document.getElementById(id); }).filter(Boolean);
    var visible = {};
    function mark() {
      var current = null;
      sections.forEach(function (sec) { if (!current && visible[sec.id]) current = sec.id; });
      links.forEach(function (a) {
        if (current && a === byId[current]) a.setAttribute('aria-current', 'location');
        else a.removeAttribute('aria-current');
      });
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { visible[e.target.id] = e.isIntersecting; });
      mark();
    }, { rootMargin: '-35% 0px -60% 0px' });
    sections.forEach(function (sec) { io.observe(sec); });
  }

  /* ---------------- Interaction E: the audit ---------------- */
  var STORE = 'calai-audit-v1';
  function initAudit(tests) {
    var form = $('#audit-form'), body = $('#audit-rows'), sumBody = $('#audit-summary-rows'), msg = $('#audit-msg');
    if (!form || !tests) return;
    var SEED_SOURCE = { boba: "It's Boba Time nutrition sheet", smoothie: 'Nutrition label, source unknown' };
    function seed() {
      return tests.map(function (t) {
        return { dish: t.dish, cuisine: t.cuisine, app: t.app, reference: t.reference, source: SEED_SOURCE[t.id] || '', seed: true };
      });
    }
    var storageOk = true, rows;
    function load() {
      try {
        var raw = window.localStorage.getItem(STORE);
        if (raw) {
          var parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) return parsed.filter(validRow);
        }
      } catch (err) { storageOk = false; }
      return seed();
    }
    function save() {
      try { window.localStorage.setItem(STORE, JSON.stringify(rows)); }
      catch (err) { storageOk = false; say('Your browser is not letting this page save. Entries will be lost when you leave; use Export CSV to keep them.', true); }
    }
    function validRow(r) {
      return r && typeof r.dish === 'string' && typeof r.cuisine === 'string' && typeof r.source === 'string' &&
        isFinite(r.app) && r.app >= 0 && isFinite(r.reference) && r.reference > 0;
    }
    function say(text, isErr) { msg.textContent = text; msg.classList.toggle('err', !!isErr); }

    function render() {
      body.textContent = '';
      rows.forEach(function (r, i) {
        var tr = el('tr');
        tr.appendChild(el('td', null, r.dish));
        tr.appendChild(el('td', null, r.cuisine));
        tr.appendChild(el('td', null, String(r.app)));
        tr.appendChild(el('td', null, String(r.reference)));
        tr.appendChild(el('td', null, fmtPct(errorPct(r.app, r.reference))));
        tr.appendChild(el('td', null, r.source));
        var td = el('td');
        var rm = el('button', { type: 'button', class: 'row-remove', 'aria-label': 'Remove ' + r.dish }, 'Remove');
        rm.addEventListener('click', function () { rows.splice(i, 1); save(); render(); say('Removed ' + r.dish + '.'); });
        td.appendChild(rm); tr.appendChild(td);
        body.appendChild(tr);
      });
      var groups = {}, order = [];
      rows.forEach(function (r) {
        var k = r.cuisine.trim().toLowerCase();
        if (!groups[k]) { groups[k] = { name: r.cuisine.trim(), n: 0, sum: 0 }; order.push(k); }
        groups[k].n++; groups[k].sum += Math.abs(errorPct(r.app, r.reference));
      });
      sumBody.textContent = '';
      order.forEach(function (k) {
        var g = groups[k], tr = el('tr');
        tr.appendChild(el('td', null, g.name));
        tr.appendChild(el('td', null, String(g.n)));
        tr.appendChild(el('td', null, (g.sum / g.n).toFixed(1) + '%'));
        sumBody.appendChild(tr);
      });
      if (!rows.length) {
        var tr = el('tr'), td = el('td', { colspan: '7' }, "No entries. Use “Reset to Jake's two tests” or add a dish.");
        tr.appendChild(td); body.appendChild(tr);
      }
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = form.elements;
      var dish = f.dish.value.trim(), cuisine = f.cuisine.value.trim(), source = f.source.value.trim();
      var appS = f.app.value.trim(), refS = f.reference.value.trim();
      var app = Number(appS), ref = Number(refS);
      var problems = [];
      [['dish', !dish, 'Add the dish name.'], ['cuisine', !cuisine, 'Add the cuisine.'],
       ['app', appS === '' || !isFinite(app) || app < 0, 'App estimate must be a number of 0 or more.'],
       ['reference', refS === '' || !isFinite(ref) || ref <= 0, 'Reference calories must be a number above 0.'],
       ['source', !source, 'Say where the reference came from.']].forEach(function (c) {
        f[c[0]].setAttribute('aria-invalid', c[1] ? 'true' : 'false');
        if (c[1]) problems.push(c[2]);
      });
      if (problems.length) { say(problems.join(' '), true); var bad = $('[aria-invalid=true]', form); if (bad) bad.focus(); return; }
      var r = { dish: dish, cuisine: cuisine, app: Math.round(app), reference: Math.round(ref), source: source };
      rows.push(r); save(); render();
      form.reset();
      say('Added ' + dish + ': ' + fmtPct(errorPct(r.app, r.reference)) + ' error. ' + rows.length + ' dishes logged.' +
        (storageOk ? ' Saved in this browser only.' : ''));
      f.dish.focus();
    });

    function csvCell(v) {
      var s = String(v);
      if (/^[=+\-@\t\r]/.test(s) && !/^[+-]?\d+(\.\d+)?%?$/.test(s)) s = "'" + s;
      return '"' + s.replace(/"/g, '""') + '"';
    }
    $('#audit-export').addEventListener('click', function () {
      var lines = [['Dish', 'Cuisine', 'App estimate', 'Reference calories', 'Error %', 'Reference source']];
      rows.forEach(function (r) { lines.push([r.dish, r.cuisine, r.app, r.reference, errorPct(r.app, r.reference), r.source]); });
      var csv = lines.map(function (l) { return l.map(csvCell).join(','); }).join('\r\n');
      var blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' });
      var a = el('a', { href: URL.createObjectURL(blob), download: 'cal-ai-cuisine-audit.csv' });
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
      say('Exported ' + rows.length + ' dishes as CSV.');
    });
    $('#audit-reset').addEventListener('click', function () {
      if (rows.some(function (r) { return !r.seed; }) && !window.confirm("Remove your entries and go back to Jake's two tests?")) return;
      rows = seed(); save(); render(); say("Reset to Jake's two tests.");
    });

    rows = load();
    render();
    form.hidden = false;
    if (!storageOk) say('This browser is not letting the page save, so entries will be lost when you leave. Use Export CSV to keep them.', true);
  }

  /* ---------------- Timeline: If nothing changes ---------------- */
  function initTimeline() {
    var root = $('#timeline');
    if (!root) return;
    var range = $('#tl-range', root), control = $('.tl-control', root), live = $('#tl-live', root);
    var panels = $$('.tl-panel', root), years = $$('.tl-years button', root);
    if (!range || panels.length !== 3) return;
    function text(i) { return panels[i].getAttribute('data-year') + ': ' + panels[i].getAttribute('data-title'); }
    function show(i, announce) {
      i = Math.max(0, Math.min(panels.length - 1, i));
      range.value = String(i);
      range.setAttribute('aria-valuetext', text(i));
      panels.forEach(function (pn, k) {
        var on = k === i;
        pn.classList.toggle('active', on);
        pn.setAttribute('aria-hidden', on ? 'false' : 'true');
      });
      years.forEach(function (y, k) { y.classList.toggle('on', k === i); y.setAttribute('aria-pressed', String(k === i)); });
      if (announce) {
        var body = panels[i].querySelector('h4 + p');
        live.textContent = text(i) + '. ' + (body ? body.textContent : '');
      }
    }
    range.addEventListener('input', function () { show(parseInt(range.value, 10), true); });
    years.forEach(function (y) {
      y.addEventListener('click', function () { show(parseInt(y.getAttribute('data-stop'), 10), true); range.focus(); });
    });
    root.classList.add('tl-live');
    control.hidden = false;
    show(0, false);
  }

  /* ---------------- Print: open everything ---------------- */
  function initPrint() {
    var opened = [];
    window.addEventListener('beforeprint', function () {
      opened = $$('details:not([open])');
      opened.forEach(function (d) { d.open = true; });
    });
    window.addEventListener('afterprint', function () { opened.forEach(function (d) { d.open = false; }); opened = []; });
  }

  /* ---------------- Boot ---------------- */
  function shortCite(mla) {
    // "Bort, Julie. "Title..." -> first chunk, for the pipeline panel
    var m = /"([^"]+)"/.exec(mla);
    return m ? m[1].replace(/\.$/, '') : mla.split('.')[0];
  }

  initLightbox();
  initAnnotations();
  initTimeline();
  initNavCurrent();
  initPrint();

  fetch('data/site-data.json', { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(function (data) {
      var byId = {};
      (data.sources || []).forEach(function (s) { byId[s.id] = { short: shortCite(s.mla) }; });
      initGuess(data.tests);
      initPipeline(data.pipeline, byId);
      initAudit(data.tests);
    })
    .catch(function (err) {
      // Fall back to the static content already in the page.
      document.documentElement.classList.remove('js');
      if (window.console) console.warn('Interactive parts need data/site-data.json served over http(s):', err.message);
    });
})();
