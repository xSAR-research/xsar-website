/* quiet-probe.js
   Subtle background for xSAR: a mostly still graph of faint nodes and links.
   A red probe sweeps quickly along the links, like an automated scan.
   Most nodes stay dark (locked). It stops on one that briefly glows open,
   then a blue defender closes it and the graph settles.
   No page copy. Pauses when the tab is hidden. Static if reduced motion.
*/
(function () {
  'use strict';

  var PROBE = '#C65D3B';   /* --color-cta */
  var OPEN = '#E07A3D';    /* --color-primary */
  var DEFEND = '#1E3A5F';  /* --color-focus */
  var NODE = 'rgba(41, 35, 31, 0.16)';
  var LINK = 'rgba(41, 35, 31, 0.09)';

  var CYCLE = 7500;
  var SCAN_START = 500;
  var SCAN_END = 1900;
  var OPEN_END = 3000;
  var CLOSE_END = 4300;

  var host = document.getElementById('quiet-probe');
  if (!host) return;

  var canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  host.appendChild(canvas);
  var ctx = canvas.getContext('2d', { alpha: true });

  var dpr = 1, w = 0, h = 0;
  var nodes = [];
  var links = [];
  var adj = [];
  var path = [];
  var segLen = [];
  var pathLen = 0;
  var openIndex = 0;
  var reduced = false;
  var hidden = false;
  var raf = 0;
  var clock = 0;
  var lastNow = 0;
  var resizeTimer = 0;

  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function hexRgba(hex, a) {
    var n = parseInt(hex.slice(1), 16);
    return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }

  function prefersReduced() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  /* Soften the moving probe over the header and H1 so the headline stays the focus. */
  function headingFade(y) {
    var band = w < 500 ? Math.min(h * 0.42, 390) : Math.min(h * 0.30, 250);
    if (y >= band) return 1;
    var t = (y - band * 0.7) / (band * 0.3);
    if (t < 0) t = 0;
    if (t > 1) t = 1;
    return 0.05 + 0.95 * t * t;
  }

  function nodeCountFor(width) {
    if (width < 500) return 14;
    if (width < 800) return 22;
    return 32;
  }

  function resize() {
    var rect = host.getBoundingClientRect();
    w = Math.max(1, Math.floor(rect.width || window.innerWidth));
    h = Math.max(1, Math.floor(rect.height || window.innerHeight));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildGraph();
    draw(reduced ? 0 : clock);
  }

  function buildGraph() {
    var rand = rng(0x51A5 ^ (w * 73856093) ^ (h * 19349663));
    var count = nodeCountFor(w);
    var padX = Math.max(24, w * 0.03);
    var padY = Math.max(24, h * 0.04);
    var minDist = w < 500 ? 54 : 72;
    nodes = [];
    var guard = 0;
    while (nodes.length < count && guard < count * 90) {
      guard += 1;
      var x = padX + rand() * (w - padX * 2);
      var y = padY + rand() * (h - padY * 2);
      var ok = true;
      for (var i = 0; i < nodes.length; i++) {
        var dx = nodes[i].x - x;
        var dy = nodes[i].y - y;
        if (dx * dx + dy * dy < minDist * minDist) {
          ok = false;
          break;
        }
      }
      if (ok) nodes.push({ x: x, y: y, r: 1.8 + rand() * 1.1 });
    }

    var n = nodes.length;
    adj = new Array(n);
    for (var i = 0; i < n; i++) adj[i] = [];
    links = [];

    var maxDist = w < 500 ? 128 : 168;
    var pairs = [];
    for (var i = 0; i < n; i++) {
      for (var j = i + 1; j < n; j++) {
        var dx = nodes[i].x - nodes[j].x;
        var dy = nodes[i].y - nodes[j].y;
        var d2 = dx * dx + dy * dy;
        if (d2 < maxDist * maxDist) pairs.push({ i: i, j: j, d2: d2 });
      }
    }
    pairs.sort(function (a, b) { return a.d2 - b.d2; });

    var degree = new Array(n);
    for (var i = 0; i < n; i++) degree[i] = 0;
    for (var p = 0; p < pairs.length; p++) {
      var a = pairs[p].i;
      var b = pairs[p].j;
      if (degree[a] >= 3 || degree[b] >= 3) continue;
      links.push([a, b]);
      adj[a].push(b);
      adj[b].push(a);
      degree[a] += 1;
      degree[b] += 1;
    }

    var parent = new Array(n);
    for (var i = 0; i < n; i++) parent[i] = i;
    function find(x) {
      while (parent[x] !== x) {
        parent[x] = parent[parent[x]];
        x = parent[x];
      }
      return x;
    }
    function union(a, b) {
      a = find(a);
      b = find(b);
      if (a !== b) parent[a] = b;
    }
    for (var k = 0; k < links.length; k++) union(links[k][0], links[k][1]);

    /* Bridge leftover components to the nearest node in another component. */
    var changed = true;
    var safety = 0;
    while (changed && safety < n) {
      changed = false;
      safety += 1;
      var bestI = -1, bestJ = -1, bestD = Infinity;
      for (var i = 0; i < n; i++) {
        for (var j = i + 1; j < n; j++) {
          if (find(i) === find(j)) continue;
          var dx = nodes[i].x - nodes[j].x;
          var dy = nodes[i].y - nodes[j].y;
          var d2 = dx * dx + dy * dy;
          if (d2 < bestD) {
            bestD = d2;
            bestI = i;
            bestJ = j;
          }
        }
      }
      if (bestI >= 0) {
        links.push([bestI, bestJ]);
        adj[bestI].push(bestJ);
        adj[bestJ].push(bestI);
        union(bestI, bestJ);
        changed = true;
      }
    }

    /* Keep the "open" glow in the open cream below the headline and above
       opaque card blocks, so the story stays visible and off the H1. */
    var keepoutTop = Math.min(h * 0.46, 390);
    var keepoutBottom = Math.min(h * 0.66, 560);
    if (keepoutBottom <= keepoutTop + 40) keepoutBottom = keepoutTop + 80;
    var candidates = [];
    for (var i = 0; i < n; i++) {
      if (nodes[i].y > keepoutTop && nodes[i].y < keepoutBottom &&
          nodes[i].x > w * 0.14 && nodes[i].x < w * 0.9) {
        candidates.push(i);
      }
    }
    if (!candidates.length) {
      for (var i = 0; i < n; i++) {
        if (nodes[i].y > keepoutTop && nodes[i].y < h * 0.72) candidates.push(i);
      }
    }
    /* Prefer the open cream to the right of the hero copy, so the glow
       doesn't sit on a line of text. */
    var preferred = [];
    for (var i = 0; i < candidates.length; i++) {
      if (nodes[candidates[i]].x > w * 0.48) preferred.push(candidates[i]);
    }
    if (preferred.length) candidates = preferred;
    openIndex = candidates.length
      ? candidates[Math.floor(rand() * candidates.length)]
      : Math.max(0, n - 1);

    var start = 0;
    var startX = Infinity;
    for (var i = 0; i < n; i++) {
      if (nodes[i].x < startX) {
        startX = nodes[i].x;
        start = i;
      }
    }
    path = buildScanPath(start, openIndex);
    measurePath();
  }

  function shortestPath(start, end) {
    if (start === end) return [start];
    var q = [start];
    var prev = {};
    var seen = {};
    seen[start] = true;
    prev[start] = -1;
    for (var qi = 0; qi < q.length; qi++) {
      var u = q[qi];
      if (u === end) break;
      var neigh = adj[u] || [];
      for (var i = 0; i < neigh.length; i++) {
        var v = neigh[i];
        if (seen[v]) continue;
        seen[v] = true;
        prev[v] = u;
        q.push(v);
      }
    }
    if (!seen[end]) return [start, end];
    var out = [];
    for (var x = end; x !== -1; x = prev[x]) out.push(x);
    out.reverse();
    return out;
  }

  function buildScanPath(start, end) {
    /* Visit as many nodes as possible, skipping the open node, then walk to it. */
    var visited = {};
    visited[end] = true;
    var route = [];
    function dfs(u) {
      visited[u] = true;
      route.push(u);
      var neigh = (adj[u] || []).slice();
      neigh.sort(function (a, b) {
        return nodes[a].x - nodes[b].x;
      });
      for (var i = 0; i < neigh.length; i++) {
        if (!visited[neigh[i]]) dfs(neigh[i]);
      }
    }
    dfs(start);
    if (!route.length) route = [start];
    var tail = shortestPath(route[route.length - 1], end);
    for (var i = 1; i < tail.length; i++) route.push(tail[i]);
    if (route[route.length - 1] !== end) route.push(end);
    return route;
  }

  function measurePath() {
    segLen = [];
    pathLen = 0;
    for (var i = 0; i < path.length - 1; i++) {
      var a = nodes[path[i]];
      var b = nodes[path[i + 1]];
      var d = Math.hypot(b.x - a.x, b.y - a.y);
      segLen.push(d);
      pathLen += d;
    }
  }

  function pointOnPath(u) {
    if (!path.length) return { x: 0, y: 0, seg: 0, passed: 0 };
    if (path.length === 1 || pathLen <= 0) {
      return { x: nodes[path[0]].x, y: nodes[path[0]].y, seg: 0, passed: 1 };
    }
    var dist = Math.max(0, Math.min(1, u)) * pathLen;
    var acc = 0;
    for (var i = 0; i < segLen.length; i++) {
      var d = segLen[i];
      if (acc + d >= dist || i === segLen.length - 1) {
        var s = d > 0 ? (dist - acc) / d : 1;
        if (s < 0) s = 0;
        if (s > 1) s = 1;
        var a = nodes[path[i]];
        var b = nodes[path[i + 1]];
        return {
          x: a.x + (b.x - a.x) * s,
          y: a.y + (b.y - a.y) * s,
          seg: i,
          passed: i + (s > 0.04 ? 1 : 0)
        };
      }
      acc += d;
    }
    var last = nodes[path[path.length - 1]];
    return { x: last.x, y: last.y, seg: segLen.length - 1, passed: path.length };
  }

  function draw(t) {
    ctx.clearRect(0, 0, w, h);
    if (!nodes.length) return;

    var scanning = false;
    var scanU = 0;
    var probeAlpha = 0;
    var openGlow = 0;
    var defendGlow = 0;
    var trailFade = 0;

    if (!reduced) {
      if (t >= SCAN_START && t < SCAN_END) {
        scanning = true;
        scanU = (t - SCAN_START) / (SCAN_END - SCAN_START);
        probeAlpha = scanU < 0.08 ? scanU / 0.08 : 1;
        trailFade = 1;
      } else if (t >= SCAN_END && t < OPEN_END) {
        scanning = true;
        scanU = 1;
        var o = (t - SCAN_END) / (OPEN_END - SCAN_END);
        openGlow = o < 0.18 ? o / 0.18 : (o > 0.82 ? (1 - o) / 0.18 : 1);
        probeAlpha = Math.max(0, 1 - (o - 0.45) / 0.55);
        trailFade = Math.max(0, 1 - o);
      } else if (t >= OPEN_END && t < CLOSE_END) {
        scanU = 1;
        var c = (t - OPEN_END) / (CLOSE_END - OPEN_END);
        openGlow = Math.max(0, 1 - c * 1.5);
        defendGlow = c < 0.55 ? Math.min(1, c / 0.28) : Math.max(0, 1 - (c - 0.55) / 0.45);
      }
    }

    var probe = (scanning || openGlow > 0) ? pointOnPath(scanU) : null;
    if (probe) {
      var pf = headingFade(probe.y);
      probeAlpha *= pf;
      trailFade *= pf;
    }
    if (nodes[openIndex]) {
      var of = headingFade(nodes[openIndex].y);
      openGlow *= of;
      defendGlow *= of;
    }

    ctx.lineWidth = 1;
    ctx.strokeStyle = LINK;
    ctx.beginPath();
    for (var i = 0; i < links.length; i++) {
      var a = nodes[links[i][0]];
      var b = nodes[links[i][1]];
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
    }
    ctx.stroke();

    if (probe && trailFade > 0.02) {
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = hexRgba(PROBE, 0.48 * trailFade);
      ctx.beginPath();
      var from = Math.max(0, probe.seg - 5);
      for (var i = from; i <= probe.seg && i < path.length - 1; i++) {
        var a = nodes[path[i]];
        var b = (i === probe.seg) ? probe : nodes[path[i + 1]];
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
      }
      ctx.stroke();
    }

    for (var i = 0; i < nodes.length; i++) {
      var nd = nodes[i];
      var r = nd.r;
      var color = NODE;
      if (probe && trailFade > 0 && path.indexOf(i) >= 0 && path.indexOf(i) <= probe.passed && i !== openIndex) {
        /* Passed nodes stay dark; only a brief faint tick as the probe goes by. */
        var distSteps = probe.passed - path.indexOf(i);
        if (distSteps >= 0 && distSteps < 2) {
          color = hexRgba(PROBE, 0.12 * trailFade);
        }
      }
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(nd.x, nd.y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    if (openGlow > 0.01 && nodes[openIndex]) {
      var on = nodes[openIndex];
      var grd = ctx.createRadialGradient(on.x, on.y, 0, on.x, on.y, 22 + 14 * openGlow);
      grd.addColorStop(0, hexRgba(OPEN, 0.62 * openGlow));
      grd.addColorStop(0.45, hexRgba(OPEN, 0.22 * openGlow));
      grd.addColorStop(1, hexRgba(OPEN, 0));
      ctx.fillStyle = grd;
      ctx.beginPath();
      ctx.arc(on.x, on.y, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = hexRgba(OPEN, 0.7 * openGlow);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(on.x, on.y, 5.5 + openGlow, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = hexRgba(OPEN, 0.85 * openGlow);
      ctx.beginPath();
      ctx.arc(on.x, on.y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    if (defendGlow > 0.01 && nodes[openIndex]) {
      var dn = nodes[openIndex];
      var radius = 12 - 5 * Math.min(1, defendGlow);
      ctx.strokeStyle = hexRgba(DEFEND, 0.85 * defendGlow);
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(dn.x, dn.y, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = hexRgba(DEFEND, 0.55 * defendGlow);
      ctx.beginPath();
      ctx.arc(dn.x, dn.y, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    if (probe && probeAlpha > 0.02) {
      ctx.fillStyle = hexRgba(PROBE, 0.35 * probeAlpha);
      ctx.beginPath();
      ctx.arc(probe.x, probe.y, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = hexRgba(PROBE, 0.9 * probeAlpha);
      ctx.beginPath();
      ctx.arc(probe.x, probe.y, 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function tick(now) {
    raf = 0;
    if (hidden || reduced) return;
    if (!lastNow) lastNow = now;
    var dt = now - lastNow;
    lastNow = now;
    if (dt < 0) dt = 0;
    if (dt > 80) dt = 80;
    clock = (clock + dt) % CYCLE;
    draw(clock);
    raf = window.requestAnimationFrame(tick);
  }

  function start() {
    if (reduced || hidden) return;
    if (!raf) {
      lastNow = 0;
      raf = window.requestAnimationFrame(tick);
    }
  }

  function stop() {
    if (raf) {
      window.cancelAnimationFrame(raf);
      raf = 0;
    }
  }

  function applyMotionPref() {
    reduced = prefersReduced();
    if (reduced) {
      stop();
      clock = 0;
      draw(0);
    } else {
      start();
    }
  }

  function onVisibility() {
    hidden = document.hidden;
    if (hidden) {
      stop();
    } else {
      lastNow = 0;
      start();
    }
  }

  window.addEventListener('resize', function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(resize, 120);
  });
  document.addEventListener('visibilitychange', onVisibility);

  var motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (motion.addEventListener) motion.addEventListener('change', applyMotionPref);
  else if (motion.addListener) motion.addListener(applyMotionPref);

  /* Used only for local review screenshots. */
  window.__quietProbe = {
    seek: function (ms) {
      clock = ((ms % CYCLE) + CYCLE) % CYCLE;
      stop();
      draw(clock);
    },
    play: function () {
      start();
    },
    cycle: CYCLE
  };

  reduced = prefersReduced();
  hidden = document.hidden;
  resize();
  if (!reduced && !hidden) start();
})();
