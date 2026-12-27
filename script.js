/* Hero: one set of plan geometry (metres), drawn flat as CAD and extruded as a model.
   Plan-oblique projection: the plan stays true to scale and heights go straight up. */
{
  const svg = document.getElementById('model'), slider = document.getElementById('lift');
  const A = 22 * Math.PI / 180, C = Math.cos(A), S = Math.sin(A), U = 60, CUT = 1.35;
  const pt = (x, y, z = 0) => [(x * C - y * S) * U, (x * S + y * C - z * .85) * U];
  const path = p => 'M' + p.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L') + 'Z';
  const line = p => path(p).slice(0, -1);
  const mix = (a, b, t) => 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * t)) + ')';

  // x0, y0, x1, y1
  const walls = [[0,0,1,.25],[3.6,0,5.2,.25],[9.8,0,11,.25],[0,7.25,5.6,7.5],[6.5,7.25,11,7.5],[0,.25,.25,7.25],
    [10.75,.25,11,1.6],[10.75,5.2,11,7.25],[4.4,.25,4.55,3.2],[4.4,4.1,4.55,7.25],[.25,4.4,3,4.55],[3.85,4.4,4.4,4.55]];
  const windows = [[1,0,3.6,.25],[5.2,0,9.8,.25],[10.75,1.6,11,5.2]];
  // x0, y0, x1, y1, z0, z1, light?
  const items = [
    [1.3,.4,3.1,2.4,0,.42],[1.4,.45,2.15,.85,.42,.58,1],[2.25,.45,3,.85,.42,.58,1],[1.3,1.6,3.1,2.2,.42,.47,1],
    [.7,.35,1.2,.8,0,.42],[3.2,.35,3.7,.8,0,.42],[.25,2.6,.85,4.3,0,1.2],
    [.25,4.65,1.05,6.4,0,.5],[.38,4.8,.92,6.25,.5,.51,1],[1.5,6.7,3.3,7.25,0,.8],[1.75,6.8,2.25,7.1,.8,.83,1],[2.55,6.8,3.05,7.1,.8,.83,1],[3.75,5.3,4.15,5.7,0,.38,1],[4.15,5.25,4.4,5.75,0,.7],
    [7,3.3,9.4,4.1,0,.4],[7,4.1,9.4,4.3,0,.72],[6.8,3.3,7,4.3,0,.55],[9.4,3.3,9.6,4.3,0,.55],
    [7.6,2,8.9,2.7,0,.33,1],[5.4,1.7,6.2,2.5,0,.4],[5.2,1.7,5.4,2.5,0,.7],
    [7.4,5.3,9.2,6.2,0,.7,1],[7.65,4.85,8.05,5.22,0,.45],[8.55,4.85,8.95,5.22,0,.45],[7.65,6.28,8.05,6.65,0,.45],[8.55,6.28,8.95,6.65,0,.45],
    [10.15,5.3,10.75,7.25,0,.88],[10.25,5.6,10.65,6.2,.88,.9,1],[4.55,4.7,4.95,6.4,0,.75]];

  const boxes = [
    ...walls.map(b => ({b, z0: 0, z1: CUT, k: 'wall'})),
    ...windows.flatMap(b => [{b, z0: 0, z1: .45, k: 'sill'}, {b, z0: .45, z1: CUT, k: 'glass'}]),
    ...items.map(b => ({b, z0: b[4], z1: b[5], k: b[6] ? 'light' : 'item'}))];

  // Back-to-front order; it does not change with height, so sort once.
  const e = 1e-6, behind = (p, q) => p.b[2] <= q.b[0] + e || p.b[3] <= q.b[1] + e;
  const before = (p, q) => {
    const f = behind(p, q), r = behind(q, p);
    return f !== r ? f : !f && p.z1 <= q.z0 + e;
  };
  const order = [], left = [...boxes];
  while (left.length) {
    let i = left.findIndex(q => !left.some(p => p !== q && before(p, q)));
    order.push(...left.splice(Math.max(i, 0), 1));
  }

  const rect = ([a, b, c, d], z = 0) => [pt(a, b, z), pt(c, b, z), pt(c, d, z), pt(a, d, z)];
  const swing = (hx, hy, from) => {
    const a = [[hx, hy]];
    for (let i = 0; i <= 12; i++) { const w = from + i * Math.PI / 24; a.push([hx + .87 * Math.cos(w), hy + .87 * Math.sin(w)]); }
    return a.map(q => pt(...q));
  };
  const doors = [swing(5.62, 7.25, -Math.PI / 2), swing(4.4, 3.22, Math.PI / 2), swing(3, 4.55, 0)];

  const dims = () => {
    let o = '';
    const add = (p, q, txt, r, off) => {
      const a = pt(...p), b = pt(...q), m = pt((p[0] + q[0]) / 2 + off[0], (p[1] + q[1]) / 2 + off[1]);
      o += `<path d="${line([a, b])}"/>`;
      for (const c of [a, b]) o += `<path stroke-width="2.4" d="M${c[0] - 7} ${c[1] + 7}l14 -14"/>`;
      o += `<text x="${m[0]}" y="${m[1]}" transform="rotate(${r} ${m[0]} ${m[1]})">${txt}</text>`;
    };
    add([0, -.7], [4.475, -.7], '4475', 22, [0, -.16]); add([4.475, -.7], [11, -.7], '6525', 22, [0, -.16]);
    add([-.7, 0], [-.7, 4.475], '4475', -68, [-.16, 0]); add([-.7, 4.475], [-.7, 7.5], '3025', -68, [-.16, 0]);
    for (const [p, q] of [[[0, -1], [0, -.15]], [[4.475, -1], [4.475, -.15]], [[11, -1], [11, -.15]], [[-1, 0], [-.15, 0]], [[-1, 4.475], [-.15, 4.475]], [[-1, 7.5], [-.15, 7.5]]])
      o += `<path d="${line([pt(...p), pt(...q)])}"/>`;
    return o;
  };
  const dimMarkup = dims();

  // CAD: white lines on black, as in model space. BIM: white and blue solids with black lines.
  const K = [10, 10, 10], white = '#fff';
  const tone = { // front (+y), side (+x), top at full height
    wall: [[255,255,255], [200,200,200], [11,92,255]], sill: [[255,255,255], [200,200,200], [240,240,240]],
    item: [[11,82,226], [6,52,150], [64,130,255]], light: [[222,222,222], [176,176,176], [255,255,255]]};

  const draw = t => {
    const ink = mix([255, 255, 255], K, t);
    let o = `<path d="${path(rect([0, 0, 11, 7.5]))}" fill="${mix(K, [238,238,238], t)}" stroke="${ink}" stroke-width="1.5"/>`;
    // Shadows fall towards +x, +y and stay on the floor
    let sh = '';
    for (const {b, z0, z1, k} of boxes) if (!z0 && k !== 'glass' && t > .01) {
      const d = z1 * t * .55, X = Math.min(b[2] + d, 11), Y = Math.min(b[3] + d * .5, 7.5), dx = X - b[2], dy = Y - b[3];
      sh += path([pt(b[0], b[1]), pt(b[2], b[1]), pt(b[2] + dx, b[1] + dy), pt(X, Y), pt(b[0] + dx, Y), pt(b[0], b[3])]);
    }
    o += `<path d="${path(rect([6.4, 1.4, 9.9, 3.8]))}" fill="${mix(K, [168,198,255], t)}" stroke="${ink}" stroke-width=".8"/>`;
    // Bathroom tile
    for (let x = .85; x < 4.3; x += .6) o += `<path d="${line([pt(x, 4.55), pt(x, 7.25)])}" stroke="${ink}" stroke-width=".5" opacity=".45"/>`;
    for (let y = 5.15; y < 7.2; y += .6) o += `<path d="${line([pt(.25, y), pt(4.4, y)])}" stroke="${ink}" stroke-width=".5" opacity=".45"/>`;
    o += `<path d="${sh}" fill="${mix(K, [190,190,190], t)}"/>`;
    for (const d of doors) o += `<path d="${path(d)}" fill="none" stroke="${ink}" stroke-width="1" opacity="${1 - t}"/>`;

    for (const {b, z0, z1, k} of order) {
      const lo = z0 * t, hi = z1 * t, [a, y0, c, d] = b;
      const front = path([pt(a, d, lo), pt(c, d, lo), pt(c, d, hi), pt(a, d, hi)]), side = path([pt(c, y0, lo), pt(c, d, lo), pt(c, d, hi), pt(c, y0, hi)]);
      if (k === 'glass') {
        if (t > .01) o += `<path d="${front + side}" fill="#a8c6ff" fill-opacity=".45" stroke="${ink}" stroke-width=".6"/>`;
        continue;
      }
      const [f, s, u] = tone[k], w = k === 'wall' ? 0 : .8;
      if (t > .01) o += `<path d="${front}" fill="${mix(K, f, t)}" stroke="${ink}" stroke-width="${w}"/><path d="${side}" fill="${mix(K, s, t)}" stroke="${ink}" stroke-width="${w}"/>`;
      if (k !== 'wall') o += `<path d="${path(rect(b, hi))}" fill="${mix(K, u, t)}" stroke="${ink}" stroke-width=".9"/>`;
    }
    // Cut plane: nothing sits above it, so wall tops go last and read as one outline
    for (const b of windows) {
      const [a, y0, c, d] = b, m = c - a > d - y0 ? [[a, (y0 + d) / 2], [c, (y0 + d) / 2]] : [[(a + c) / 2, y0], [(a + c) / 2, d]];
      o += `<path d="${path(rect(b, CUT * t))}" fill="none" stroke="${white}" stroke-width="1"/><path d="${line(m.map(q => pt(...q, CUT * t)))}" stroke="${white}" stroke-width="1"/>`;
    }
    const tops = walls.map(b => path(rect(b, CUT * t))).join('');
    o += `<path d="${tops}" fill="none" stroke="${white}" stroke-width="3.6"/><path d="${tops}" fill="${mix(K, tone.wall[2], t)}"/>`;
    o += `<g opacity="${Math.max(0, 1 - t * 1.6)}" fill="none" stroke="${white}" stroke-width="1" font-family="Archivo,Arial,sans-serif" font-size="19" text-anchor="middle">${dimMarkup.replace(/<text/g, `<text fill="${white}" stroke="none"`)}</g>`;
    svg.innerHTML = o;
  };

  const x0 = pt(-1.1, 7.5)[0] - 8, x1 = pt(11, -1)[0] + 14, top = pt(0, -1.1)[1] - 16, bottom = pt(11, 7.5)[1] + 10;
  svg.setAttribute('viewBox', `${x0} ${top} ${x1 - x0} ${bottom - top}`);

  let raf = 0;
  slider.addEventListener('input', () => { cancelAnimationFrame(raf); draw(slider.value / 100); });
  draw(1);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && !document.hidden) {
    let start;
    const step = now => {
      start ??= now;
      const p = Math.min(Math.max((now - start - 700) / 1900, 0), 1), t = p * p * (3 - 2 * p);
      slider.value = t * 100; draw(t);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }
}

/* Markup drawing: an interior elevation before and after revision */
{
  const svg = document.getElementById('elev'), ink = '#0a0a0a', pen = '#0b5cff';
  const r = (x, y, w, h, f = '#fff', s = 1.4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="${ink}" stroke-width="${s}"/>`;
  const l = (x, y, X, Y, s = 1) => `<path d="M${x} ${y}L${X} ${Y}" stroke="${ink}" stroke-width="${s}"/>`;
  const cloud = (x, y, w, h) => {
    const n = Math.round(w / 22), m = Math.round(h / 22), a = w / n, b = h / m, arc = (dx, dy) => `a13 13 0 0 1 ${dx} ${dy}`;
    return `<path d="M${x} ${y}${arc(a, 0).repeat(n)}${arc(0, b).repeat(m)}${arc(-a, 0).repeat(n)}${arc(0, -b).repeat(m)}" fill="none" stroke="${pen}" stroke-width="2.6"/>`;
  };
  const note = (x, y, s) => `<text x="${x}" y="${y}" fill="${pen}" font-size="19" font-weight="600" stroke="#fff" stroke-width="7" paint-order="stroke">${s}</text>`;
  const lead = d => `<path d="${d}" fill="none" stroke="${pen}" stroke-width="2.6"/>`;
  const lamp = x => l(x, 60, x, 176) + `<path d="M${x - 15} 208L${x - 8} 176H${x + 8}L${x + 15} 208Z" fill="#0a0a0a" stroke="${ink}" stroke-width="1.4"/>`;
  const table = (x, shelf) => r(x, 290, 78, 70) + (shelf ? l(x, 325, x + 78, 325, 1.4) : '');
  let o = r(40, 60, 680, 300, '#fff', 2.4) + `<path d="M20 360H740" stroke="${ink}" stroke-width="5"/>`;
  for (let x = 125; x < 720; x += 85) o += l(x, 60, x, 348, .7);
  o += r(40, 348, 680, 12) + r(253, 196, 254, 110, '#0a0a0a') + '<path d="M380 198V306" stroke="#fff" stroke-width="1"/>' + r(253, 296, 254, 46) + r(270, 268, 100, 30) + r(390, 268, 100, 30) + l(265, 342, 265, 360, 4) + l(495, 342, 495, 360, 4);
  o += lamp(214) + table(175, true);
  o += `<g class="before">${lamp(592) + table(507, false) + cloud(562, 160, 62, 62) + cloud(500, 280, 94, 88)}${note(566, 112, 'Centre over')}${note(566, 134, 'side table')}${lead('M596 142V152')}${note(612, 306, 'Add shelf,')}${note(612, 328, 'as left side')}</g>`;
  o += `<g class="after">${lamp(546) + table(507, true)}</g>`;
  // Dimension string along the bottom
  o += l(40, 396, 720, 396) + [40, 175, 253, 507, 585, 720].map(x => l(x, 380, x, 404) + l(x - 5, 401, x + 5, 391, 2)).join('');
  o += [[107, 1350], [214, 780], [380, 2540], [546, 780], [652, 1350]].map(([x, t]) => `<text x="${x}" y="420" font-size="16" text-anchor="middle" fill="${ink}">${t}</text>`).join('');
  svg.innerHTML = `<g font-family="Archivo,Arial,sans-serif">${o}</g>`;
  for (const i of document.querySelectorAll('input[name=state]')) i.addEventListener('change', () => svg.setAttribute('class', i.value));
  svg.setAttribute('class', document.querySelector('input[name=state]:checked').value);
}

/* Contact form: writes an email in the visitor's own mail app. No server needed. */
{
  const form = document.getElementById('form');
  form.addEventListener('submit', ev => {
    ev.preventDefault();
    const d = new FormData(form), to = document.getElementById('email').getAttribute('href');
    const body = `${d.get('msg')}\n\n${d.get('name')}\n${d.get('company')}`;
    location.href = `${to}?subject=${encodeURIComponent('Project enquiry: ' + d.get('type'))}&body=${encodeURIComponent(body)}`;
    document.getElementById('status').textContent = "Your email app should now be open. If it isn't, write to the address on this page.";
  });
}
