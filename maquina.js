// Máquina de transformaciones de la página de Divulgación.
// Cada transformación es T(x, y) = A (x, y) + b. Las flechas son las columnas de A y el punto del que salen es b.
// La máquina manda una figura K a F(K) = T1(K) ∪ ... ∪ TN(K). Si las T achican, F tiene un único punto fijo.
{
  const $ = id => document.getElementById(id);
  const espanol = document.documentElement.lang.startsWith('es');
  const MAX = 8;          // cantidad máxima de transformaciones
  const PASOS = 10;       // último paso del control; el lugar siguiente es el punto fijo
  const COPIAS = 20000;   // con más copias que estas, el paso se dibuja con puntos al azar
  const BORDE = 1.5;      // cada par de ejes muestra [-1,5; 1,5] x [-1,5; 1,5], o más si las flechas no entran

  const T = espanol ? {
    identidad: 'Todas las transformaciones son la identidad: la máquina no cambia nada y cualquier figura es un punto fijo. Achicá las flechas o elegí un ejemplo.',
    fijo: 'Punto fijo: si lo ponés en la máquina, sale igual.',
    origen: 'Las transformaciones son lineales y achican: el único punto fijo es el origen. Arrastrá los puntos b para separar las copias.',
    punto: 'El punto fijo es un solo punto.',
    agranda: i => `T${sub(i)} no achica, así que no hay un punto fijo garantizado. Se ve el paso 5.`,
    compuesta: 'Al componer estas transformaciones se deja de achicar, así que no hay un punto fijo garantizado. Se ve el paso 5.',
    duda: 'No se pudo comprobar que estas transformaciones achiquen. Se ve el paso 5.',
    paso: (n, c) => n === 0 ? 'Paso 0: la figura inicial' : `Paso ${n}: ${c.toLocaleString('es-AR')} ${c === 1 ? 'copia' : 'copias'}`,
    pasoFijo: 'Punto fijo', marcha: 'Poner en marcha', parar: 'Parar', volver: 'Volver a la identidad',
    sinDim: 'Aparece cuando hay un punto fijo garantizado.',
    dimPunto: 'El punto fijo es un solo punto, así que su dimensión es 0.',
    abierto: 'Las transformaciones son semejanzas y el programa comprobó la condición de abierto, así que la dimensión de K es exactamente s.',
    sinAbierto: 'Las transformaciones son semejanzas, pero el programa no pudo comprobar la condición de abierto. Si las copias se superponen, la dimensión puede ser menor que s. Lo seguro es que no es mayor.',
    afin: k => `Alguna transformación deforma las figuras, así que se usan los valores singulares. La suma recorre ${k === 1 ? 'las transformaciones' : `todas las composiciones A<sub>w</sub> de ${k} transformaciones`} y da una cota superior.`,
    casiTodo: ' Como todas las normas son menores que 1/2, para casi toda elección de los puntos b la dimensión de K es la dimensión de afinidad, el límite de estas cotas (o 2, si ese límite es mayor).',
    trivial: ' La cuenta da 2 o más, y ninguna figura del plano tiene dimensión mayor que 2.',
    origenDe: 'b', manija: (i, q, p) => `T${i}, ${q}: ${p}. Se mueve con las flechas del teclado.`,
  } : {
    identidad: 'Every transformation is the identity: the machine changes nothing, and any shape is a fixed point. Shrink the arrows or pick an example.',
    fijo: 'Fixed point: feed it to the machine and it comes out unchanged.',
    origen: 'The transformations are linear and shrink: the only fixed point is the origin. Drag the b dots to pull the copies apart.',
    punto: 'The fixed point is a single point.',
    agranda: i => `T${sub(i)} does not shrink, so a fixed point is not guaranteed. Showing step 5.`,
    compuesta: 'Composing these transformations stops shrinking, so a fixed point is not guaranteed. Showing step 5.',
    duda: 'Could not verify that these transformations shrink. Showing step 5.',
    paso: (n, c) => n === 0 ? 'Step 0: the starting shape' : `Step ${n}: ${c.toLocaleString('en')} ${c === 1 ? 'copy' : 'copies'}`,
    pasoFijo: 'Fixed point', marcha: 'Run the machine', parar: 'Stop', volver: 'Back to the identity',
    sinDim: 'It appears when a fixed point is guaranteed.',
    dimPunto: 'The fixed point is a single point, so its dimension is 0.',
    abierto: 'The transformations are similarities and the program verified the open set condition, so the dimension of K is exactly s.',
    sinAbierto: 'The transformations are similarities, but the program could not verify the open set condition. If the copies overlap, the dimension may be smaller than s. What is certain is that it is not larger.',
    afin: k => `Some transformation distorts shapes, so singular values are used. The sum runs over ${k === 1 ? 'the transformations' : `all compositions A<sub>w</sub> of ${k} transformations`} and gives an upper bound.`,
    casiTodo: ' Since every norm is less than 1/2, for almost every choice of the dots b the dimension of K is the affinity dimension, the limit of these bounds (or 2, if that limit is larger).',
    trivial: ' The computation gives 2 or more, and no shape in the plane has dimension larger than 2.',
    origenDe: 'b', manija: (i, q, p) => `T${i}, ${q}: ${p}. Move it with the arrow keys.`,
  };
  const sub = i => '₀₁₂₃₄₅₆₇₈₉'[i];
  const num = x => {
    const s = (Math.abs(x) < 0.005 ? 0 : x).toFixed(2).replace('-', '−');
    return espanol ? s.replace('.', ',') : s;
  };
  const par = (x, y) => `(${num(x)}${espanol ? ';' : ','} ${num(y)})`;

  // Una transformación es [a, b, c, d, e, f]:  T(x, y) = (a x + b y + e, c x + d y + f).
  const identidad = () => [1, 0, 0, 1, 0, 0];
  const componer = (p, q) => [
    p[0] * q[0] + p[1] * q[2], p[0] * q[1] + p[1] * q[3],
    p[2] * q[0] + p[3] * q[2], p[2] * q[1] + p[3] * q[3],
    p[0] * q[4] + p[1] * q[5] + p[4], p[2] * q[4] + p[3] * q[5] + p[5]];
  const det = m => m[0] * m[3] - m[1] * m[2];

  // Norma de operador: el mayor valor singular de la parte lineal.
  function norma(m) {
    const s = m[0] ** 2 + m[1] ** 2 + m[2] ** 2 + m[3] ** 2;
    return Math.sqrt((s + Math.sqrt(Math.max(0, s * s - 4 * det(m) ** 2))) / 2);
  }
  // Radio espectral de la parte lineal.
  function radio(m) {
    const t = (m[0] + m[3]) / 2, d = det(m), q = t * t - d;
    return q < 0 ? Math.sqrt(d) : Math.abs(t) + Math.sqrt(q);
  }

  // Figuras iniciales, adentro del cuadrado [-1, 1] x [-1, 1].
  const FIGURAS = {
    cuadrado: [[-1, -1], [1, -1], [1, 1], [-1, 1]],
    triangulo: [[-1, -1], [1, -1], [0, 1]],
    circulo: Array.from({ length: 28 }, (_, i) => [Math.cos(i * Math.PI / 14), Math.sin(i * Math.PI / 14)]),
    letra: [[-.7, -1], [-.25, -1], [-.25, -.2], [.4, -.2], [.4, .2], [-.25, .2], [-.25, .6], [.7, .6], [.7, 1], [-.7, 1]],
  };

  // Ejemplos con sus fórmulas usuales. centrar() los lleva al cuadrado [-1, 1] x [-1, 1].
  const r3 = Math.sqrt(3), t = 1 / 3;
  const EJEMPLOS = {
    sierpinski: [[.5, 0, 0, .5, 0, 0], [.5, 0, 0, .5, .5, 0], [.5, 0, 0, .5, .25, r3 / 4]],
    koch: [[t, 0, 0, t, 0, 0], [1 / 6, -r3 / 6, r3 / 6, 1 / 6, t, 0], [1 / 6, r3 / 6, -r3 / 6, 1 / 6, .5, r3 / 6], [t, 0, 0, t, 2 * t, 0]],
    dragon: [[.5, -.5, .5, .5, 0, 0], [-.5, -.5, .5, -.5, 1, 0]],
    helecho: [[.85, .04, -.04, .85, 0, 1.6], [.2, -.26, .23, .22, 0, 1.6], [-.15, .28, .26, .24, 0, .44], [0, 0, 0, .16, 0, 0]],
    arbol: [[.42, -.42, .42, .42, 0, .2], [.42, .42, -.42, .42, 0, .2], [.1, 0, 0, .1, 0, .2], [0, 0, 0, .5, 0, 0]],
    alfombra: [0, 1, 2, 3, 5, 6, 7, 8].map(i => [t, 0, 0, t, (i % 3) * t, Math.floor(i / 3) * t]),
  };

  let mapas = Array.from({ length: 3 }, identidad);
  let figura = 'cuadrado', paso = PASOS + 1, elegida = -1, reloj = 0;

  // Azar con semilla fija, para que el dibujo no titile al mover las flechas.
  function azar() {
    let s = 20210314;
    return () => {
      s = s + 0x6D2B79F5 | 0;
      let z = Math.imul(s ^ s >>> 15, 1 | s);
      z = z + Math.imul(z ^ z >>> 7, 61 | z) ^ z;
      return ((z ^ z >>> 14) >>> 0) / 4294967296;
    };
  }
  // Cada transformación se sortea con probabilidad proporcional al área de su copia.
  function acumuladas(ms) {
    const areas = ms.map(m => Math.abs(det(m))), total = areas.reduce((a, b) => a + b, 0) || 1;
    const pesos = areas.map(a => Math.max(a / total, .03)), suma = pesos.reduce((a, b) => a + b, 0);
    let s = 0;
    return pesos.map(p => s += p / suma);
  }
  const sortear = (cortes, u) => { let i = 0; while (i < cortes.length - 1 && u > cortes[i]) i++; return i; };

  // Puntos del punto fijo. Arranca en el punto fijo de T1, que ya pertenece al conjunto.
  function puntosFijo(ms, cantidad) {
    const [a, b, c, d, e, f] = ms[0], D = (1 - a) * (1 - d) - b * c;
    let x = ((1 - d) * e + b * f) / D, y = (c * e + (1 - a) * f) / D;
    const u = azar(), cortes = acumuladas(ms), xs = new Float64Array(cantidad), ys = new Float64Array(cantidad), de = new Uint8Array(cantidad);
    for (let k = 0; k < cantidad; k++) {
      const i = sortear(cortes, u()), m = ms[i], nx = m[0] * x + m[1] * y + m[4];
      y = m[2] * x + m[3] * y + m[5]; x = nx;
      xs[k] = x; ys[k] = y; de[k] = i;
    }
    return { xs, ys, de };
  }

  function adentro(poligono, x, y) {
    let si = false;
    for (let i = 0, j = poligono.length - 1; i < poligono.length; j = i++) {
      const [xi, yi] = poligono[i], [xj, yj] = poligono[j];
      if (yi > y !== yj > y && x < (xj - xi) * (y - yi) / (yj - yi) + xi) si = !si;
    }
    return si;
  }
  // Puntos del paso n: un punto al azar de la figura inicial y n transformaciones al azar.
  function puntosPaso(ms, n, cantidad) {
    const u = azar(), cortes = acumuladas(ms), pol = FIGURAS[figura];
    const xs = new Float64Array(cantidad), ys = new Float64Array(cantidad), de = new Uint8Array(cantidad);
    for (let k = 0; k < cantidad; k++) {
      let x, y, i = 0;
      do { x = 2 * u() - 1; y = 2 * u() - 1; } while (!adentro(pol, x, y));
      for (let j = 0; j < n; j++) {
        i = sortear(cortes, u());
        const m = ms[i], nx = m[0] * x + m[1] * y + m[4];
        y = m[2] * x + m[3] * y + m[5]; x = nx;
      }
      xs[k] = x; ys[k] = y; de[k] = i;
    }
    return { xs, ys, de };
  }
  // Copias del paso n: todas las composiciones de n transformaciones, con la última que se aplicó.
  function copiasPaso(ms, n) {
    let lista = [{ m: identidad(), de: -1 }];
    for (let j = 0; j < n; j++) lista = lista.flatMap(p => ms.map((q, i) => ({ m: componer(p.m, q), de: p.de < 0 ? i : p.de })));
    return lista;
  }

  function centrar(ms) {
    const { xs, ys } = puntosFijo(ms, 60000);
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    xs.forEach((x, k) => { const y = ys[k]; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); });
    const s = 2 / Math.max(x1 - x0, y1 - y0), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    return ms.map(([a, b, c, d, e, f]) => [a, b, c, d, s * (a * cx + b * cy + e - cx), s * (c * cx + d * cy + f - cy)]);
  }

  // ¿Achican? Alcanza con que toda composición larga se parta en bloques de norma menor que 1.
  // Si alguna composición tiene radio espectral mayor o igual que 1, no hay garantía.
  function analizar(ms) {
    if (ms.every(m => m.every((v, i) => Math.abs(v - identidad()[i]) < 1e-9))) return { tipo: 'identidad' };
    const malo = ms.findIndex(m => radio(m) > 1 - 1e-6);
    if (malo >= 0) return { tipo: 'agranda', i: malo + 1 };
    let quedan = ms.filter(m => norma(m) >= 1 - 1e-6);
    for (let k = 0; quedan.length && k < 300; k++) {
      const nuevas = [];
      for (const p of quedan) for (const q of ms) {
        const r = componer(p, q);
        if (radio(r) > 1 - 1e-6) return { tipo: 'compuesta' };
        if (norma(r) >= 1 - 1e-6) nuevas.push(r);
      }
      if (nuevas.length > 3000) return { tipo: 'duda' };
      quedan = nuevas;
    }
    return { tipo: quedan.length ? 'duda' : 'achica' };
  }

  // ---------- Dimensión del punto fijo ----------
  // Valores singulares de la parte lineal, de mayor a menor.
  const singulares = m => { const g = norma(m); return [g, g > 0 ? Math.abs(det(m)) / g : 0]; };
  const esSemejanza = m => { const [g, h] = singulares(m); return g > 1e-9 && g - h < 1e-6; };

  // Cápsula convexa de una lista de puntos (cadena monótona).
  function capsula(pts) {
    pts.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
    pts = pts.filter((p, i) => !i || Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) > 1e-10);
    if (pts.length < 3) return pts;
    const media = lista => {
      const h = [];
      for (const p of lista) {
        while (h.length > 1) {
          const [a, b] = h.slice(-2);
          if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 1e-13) break;
          h.pop();
        }
        h.push(p);
      }
      return h.slice(0, -1);
    };
    return [...media(pts), ...media([...pts].reverse())];
  }

  // Condición de abierto. Prueba con U = interior de la cápsula convexa de K, que siempre cumple T(U) ⊂ U:
  // falta ver que las copias T(U) no se corten. Si esta U no sirve, puede servir otra, así que "false" es "no se sabe".
  // Si K está en una recta, el mismo control con segmentos equivale a tomar U = un rectángulo alrededor de K.
  function abierto(ms) {
    const aplicar = (m, h) => h.map(([x, y]) => [m[0] * x + m[1] * y + m[4], m[2] * x + m[3] * y + m[5]]);
    const p = puntosFijo(ms, 1);
    let h = [[p.xs[0], p.ys[0]]], listo = false;
    for (let k = 0; k < 400 && !listo; k++) {
      const nueva = capsula(ms.flatMap(m => aplicar(m, h)));
      if (nueva.length > 1500) return false;
      listo = nueva.length === h.length && nueva.every((q, i) => Math.hypot(q[0] - h[i][0], q[1] - h[i][1]) < 1e-10);
      h = nueva;
    }
    if (!listo || h.length < 2) return false;
    const copias = ms.map(m => aplicar(m, h));
    const separadas = (P, Q) => [P, Q].some(R => R.some((a, i) => {
      const b = R[(i + 1) % R.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (l < 1e-12) return false;
      // En una recta se mira la dirección del segmento; en el plano, la normal de cada lado.
      const [ux, uy] = h.length === 2 ? [(b[0] - a[0]) / l, (b[1] - a[1]) / l] : [(b[1] - a[1]) / l, (a[0] - b[0]) / l];
      const pr = S => S.map(q => q[0] * ux + q[1] * uy), A = pr(P), B = pr(Q);
      return Math.max(Math.min(...A) - Math.max(...B), Math.min(...B) - Math.max(...A)) > -1e-7;
    }));
    return copias.every((P, i) => copias.slice(i + 1).every(Q => separadas(P, Q)));
  }

  // Menor s de [0, 2] a partir del cual suma(s) < 1; Infinity si no hay.
  function despejar(suma, tope = 2) {
    let a = 0;
    while (a <= tope && suma(a + .02) >= 1) a += .02;
    if (a > tope) return Infinity;
    let b = a + .02;
    for (let k = 0; k < 40; k++) { const c = (a + b) / 2; if (suma(c) >= 1) a = c; else b = c; }
    return b;
  }

  // Devuelve { caso, s, ... } para transformaciones que tienen punto fijo garantizado.
  function dimension(todas, unPunto) {
    // Dos transformaciones iguales hacen la misma copia: cuentan una sola vez.
    const ms = todas.filter((m, i) => !todas.slice(0, i).some(q => q.every((v, j) => Math.abs(v - m[j]) < 1e-9)));
    if (unPunto) return { caso: 'punto', s: 0 };
    if (ms.every(esSemejanza)) {
      const rs = ms.map(m => Math.sqrt(Math.abs(det(m))));
      return { caso: 'semejanzas', rs, s: despejar(s => rs.reduce((t, r) => t + r ** s, 0), 60), exacta: abierto(ms) };
    }
    // Para cada largo k, la raíz de la suma de φˢ(A_w) sobre las composiciones de largo k es una cota superior.
    let palabras = [identidad()], mejor = Infinity, largo = 1;
    for (let k = 1; palabras.length * ms.length <= 4096 && k <= 40; k++) {
      palabras = palabras.flatMap(p => ms.map(q => componer(p, q)));
      const vs = palabras.map(singulares);
      const phi = s => vs.reduce((t, [g, h]) => t + (s <= 1 ? g ** s : g * h ** (s - 1)), 0);
      const raiz = despejar(phi, 1.98);
      if (raiz < mejor) { mejor = raiz; largo = k; }
    }
    return { caso: 'afin', s: mejor, largo, chicas: ms.every(m => norma(m) < .5 && Math.abs(det(m)) > 1e-9) };
  }

  // Las razones van con tres decimales cuando hacen falta: 0,5 se ve 0,50 y 1/3 se ve 0,333.
  const razon = r => { const t = (Math.round(r * 1000) / 1000).toFixed(3).replace(/0$/, ''); return espanol ? t.replace('.', ',') : t; };

  function mostrarDimension(estado, unPunto) {
    const s2 = x => `<i>${x}</i>`, S = '<sup><i>s</i></sup>';
    let corta = 'dim K', cuenta = '', texto = T.sinDim;
    if (estado.tipo === 'achica') {
      const d = dimension(mapas, unPunto), arriba = x => num(Math.ceil(x * 100 - 1e-6) / 100);
      if (d.caso === 'punto') { corta = 'dim K = 0'; texto = T.dimPunto; }
      else if (d.caso === 'semejanzas') {
        const iguales = d.rs.every(r => Math.abs(r - d.rs[0]) < 1e-6), n = d.rs.length;
        cuenta = `<p>${d.rs.map(r => razon(r) + S).join(' + ')} = 1</p><p>${s2('s')} ${
          iguales ? `= log ${n} / log(1/${razon(d.rs[0])}) ` : ''}≈ ${num(d.s)}</p>`;
        corta = d.exacta ? `dim K = s ≈ ${num(d.s)}` : `dim K ≤ ${arriba(Math.min(d.s, 2))}`;
        texto = (d.exacta ? T.abierto : T.sinAbierto) + (!d.exacta && d.s >= 2 - 1e-6 ? T.trivial : '');
      } else {
        const hay = d.s < 2;
        cuenta = `<p>∑ φ${S}(A<sub>w</sub>) = 1</p>` + (hay ? `<p>${s2('s')} ≈ ${num(d.s)}</p>` : '');
        corta = `dim K ≤ ${hay ? arriba(d.s) : 2}`;
        texto = T.afin(d.largo) + (hay ? '' : T.trivial) + (d.chicas ? T.casiTodo : '');
      }
    }
    $('dim').textContent = corta === 'dim K' ? '' : corta;
    $('dim-cuenta').innerHTML = cuenta;
    $('dim-corta').textContent = corta === 'dim K' ? '' : corta;
    $('dim-texto').innerHTML = texto;
  }

  // ---------- Dibujo grande ----------
  const lienzo = $('resultado'), ctx = lienzo.getContext('2d');
  const color = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  const CREMA = color('--hilo'), LINEA = color('--linea'), MARCA = getComputedStyle($('maquina')).getPropertyValue('--marca').trim();
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const rgbCrema = rgb(CREMA), rgbMarca = rgb(MARCA);

  function dibujar(rapido) {
    const lado = Math.round(lienzo.clientWidth * Math.min(devicePixelRatio || 1, 2));
    if (!lado) return;
    if (lienzo.width !== lado) lienzo.width = lienzo.height = lado;

    const estado = analizar(mapas), fijo = paso > PASOS;
    const n = !fijo ? paso : estado.tipo === 'identidad' ? 0 : 5;
    const copias = mapas.length ** n;
    let puntos = null, poligonos = null, alcance = 0;
    if (fijo && estado.tipo === 'achica') puntos = puntosFijo(mapas, rapido ? 150000 : 700000);
    else if (copias <= COPIAS) poligonos = copiasPaso(mapas, n);
    else puntos = puntosPaso(mapas, n, rapido ? 60000 : 350000);

    const pol = FIGURAS[figura];
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    const medir = (x, y) => { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; };
    if (puntos) for (let k = 0; k < puntos.xs.length; k++) medir(puntos.xs[k], puntos.ys[k]);
    else for (const { m } of poligonos) for (const [x, y] of pol) medir(m[0] * x + m[1] * y + m[4], m[2] * x + m[3] * y + m[5]);
    alcance = Math.max(-x0, x1, -y0, y1);

    // La vista es fija y solo se aleja si el dibujo no entra.
    const medio = Math.min(Math.max(1.12, alcance * 1.06), 1e6), k = lado / (2 * medio);
    const X = x => lado / 2 + k * x, Y = y => lado / 2 - k * y;
    ctx.clearRect(0, 0, lado, lado);
    ctx.strokeStyle = LINEA; ctx.lineWidth = lado / 700; ctx.globalAlpha = .7;
    ctx.beginPath(); ctx.moveTo(0, Y(0)); ctx.lineTo(lado, Y(0)); ctx.moveTo(X(0), 0); ctx.lineTo(X(0), lado); ctx.stroke();
    ctx.globalAlpha = 1;

    const unPunto = puntos && fijo && Math.max(x1 - x0, y1 - y0) < .01;
    if (unPunto) {
      ctx.fillStyle = CREMA; ctx.beginPath(); ctx.arc(X(x0), Y(y0), lado / 70, 0, 7); ctx.fill();
    } else if (puntos) {
      const img = ctx.getImageData(0, 0, lado, lado), d = img.data;
      for (let j = 0; j < puntos.xs.length; j++) {
        const px = X(puntos.xs[j]) | 0, py = Y(puntos.ys[j]) | 0;
        if (px < 0 || py < 0 || px >= lado || py >= lado) continue;
        const c = puntos.de[j] === elegida ? rgbMarca : rgbCrema, o = 4 * (py * lado + px);
        d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
    } else {
      ctx.lineWidth = lado / 900;
      for (const turno of [false, true]) {
        ctx.fillStyle = ctx.strokeStyle = turno ? MARCA : CREMA;
        for (const { m, de } of poligonos) {
          if ((elegida >= 0 && de === elegida) !== turno) continue;
          ctx.beginPath();
          for (const [x, y] of pol) ctx.lineTo(X(m[0] * x + m[1] * y + m[4]), Y(m[2] * x + m[3] * y + m[5]));
          ctx.closePath(); ctx.fill(); ctx.stroke();
        }
      }
    }

    // Mientras se ve un paso intermedio, si K es un punto se decide con sus puntos.
    let punto = unPunto;
    if (!fijo && estado.tipo === 'achica') {
      const q = puntosFijo(mapas, 2000);
      punto = q.xs.every((x, j) => Math.hypot(x - q.xs[0], q.ys[j] - q.ys[0]) < .01);
    }
    mostrarDimension(estado, punto);

    const lineales = mapas.every(m => Math.hypot(m[4], m[5]) < 1e-9);
    const texto = !fijo ? T.paso(paso, copias)
      : estado.tipo === 'achica' ? (unPunto ? (lineales ? T.origen : T.punto) : T.fijo)
      : estado.tipo === 'agranda' ? T.agranda(estado.i) : T[estado.tipo];
    if ($('estado').textContent !== texto) $('estado').textContent = texto;
    $('paso').value = paso;
    $('paso').setAttribute('aria-valuetext', fijo ? T.pasoFijo : T.paso(paso, copias));
  }

  let pedido = 0, fino = 0;
  function actualizar() {
    cancelAnimationFrame(pedido); clearTimeout(fino);
    pedido = requestAnimationFrame(() => dibujar(true));
    fino = setTimeout(() => dibujar(false), 160);
  }

  // ---------- Un par de ejes por transformación ----------
  let paneles = [];
  const flecha = (x0, y0, x1, y1) => {
    const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy);
    if (l < 1) return '';
    const p = Math.min(17, l), ux = dx / l, uy = dy / l, bx = x1 - ux * p, by = y1 - uy * p, a = p * .5;
    return `M${x0} ${y0}L${bx} ${by}M${x1} ${y1}L${bx - uy * a} ${by + ux * a}L${bx + uy * a} ${by - ux * a}Z`;
  };

  function crearPanel(i) {
    const div = document.createElement('article');
    div.className = 'panel';
    div.innerHTML = `<h3>T${sub(i + 1)}</h3>
      <svg viewBox="-150 -150 300 300">
        <path class="ejes"/>
        <polygon class="copia"/>
        <path class="canonica"/>
        <path class="e1"/><path class="e2"/>
        <text class="t1">e₁</text><text class="t2">e₂</text><text class="tb">b</text>
        ${['b', 'e1', 'e2'].map(q => `<g class="manija ${q}" data-q="${q}" tabindex="0" role="button"><circle r="24"/><circle r="8"/></g>`).join('')}
      </svg>
      <p class="valores"><span class="v1"></span><span class="v2"></span><span class="vb"></span><span class="vr"></span></p>
      <button type="button">${T.volver}</button>`;
    const q = s => div.querySelector(s), svg = q('svg');
    let borde = BORDE, moviendo = false, orientacion = det(mapas[i]) < 0 ? -1 : 1;

    const mover = (cual, x, y) => {
      const m = mapas[i], lim = v => moviendo ? Math.max(-borde * .95, Math.min(borde * .95, v)) : Math.max(-3, Math.min(3, v));
      x = lim(x); y = lim(y);
      if (cual === 'b') { m[4] = x; m[5] = y; }
      else if (cual === 'e1') { m[0] = x - m[4]; m[2] = y - m[5]; }
      else { m[1] = x - m[4]; m[3] = y - m[5]; }
      // Con "solo semejanzas", la otra flecha acompaña: mismo largo, perpendicular y del mismo lado.
      if (cual !== 'b' && $('semejanzas').checked) {
        const lado = cual === 'e1' ? [m[0], m[2]] : [m[1], m[3]];
        const o = orientacion;
        if (cual === 'e1') { m[1] = -o * lado[1]; m[3] = o * lado[0]; }
        else { m[0] = o * lado[1]; m[2] = -o * lado[0]; }
      } else if (Math.abs(det(m)) > 1e-9) orientacion = Math.sign(det(m));
      pintar(); actualizar();
    };
    const lugar = cual => {
      const m = mapas[i];
      return cual === 'b' ? [m[4], m[5]] : cual === 'e1' ? [m[0] + m[4], m[2] + m[5]] : [m[1] + m[4], m[3] + m[5]];
    };
    // Las coordenadas de la flecha se pegan a 0, ±0,5 y ±1 cuando pasan cerca.
    const iman = v => { const c = Math.round(v * 2) / 2; return Math.abs(v - c) < .03 ? c : Math.round(v * 100) / 100; };

    div.querySelectorAll('.manija').forEach(g => {
      const cual = g.dataset.q;
      let corrimiento = null;
      const posicion = ev => {
        const r = svg.getBoundingClientRect();
        return [((ev.clientX - r.left) / r.width - .5) * 2 * borde, (.5 - (ev.clientY - r.top) / r.height) * 2 * borde];
      };
      g.addEventListener('pointerdown', ev => {
        if (ev.button) return;
        const p = posicion(ev), l = lugar(cual);
        corrimiento = [l[0] - p[0], l[1] - p[1]]; moviendo = true;
        g.setPointerCapture(ev.pointerId); g.focus({ preventScroll: true }); ev.preventDefault();
      });
      g.addEventListener('pointermove', ev => {
        if (!corrimiento) return;
        const p = posicion(ev), b = cual === 'b' ? [0, 0] : [mapas[i][4], mapas[i][5]];
        mover(cual, b[0] + iman(p[0] + corrimiento[0] - b[0]), b[1] + iman(p[1] + corrimiento[1] - b[1]));
      });
      for (const fin of ['pointerup', 'pointercancel']) g.addEventListener(fin, () => { corrimiento = null; moviendo = false; pintar(); });
      g.addEventListener('keydown', ev => {
        const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[ev.key];
        if (!d) return;
        ev.preventDefault();
        const l = lugar(cual), h = ev.shiftKey ? .1 : .02;
        mover(cual, l[0] + d[0] * h, l[1] + d[1] * h);
      });
    });
    const elegir = () => { if (elegida !== i) { elegida = i; marcar(); actualizar(); } };
    const soltar = () => { if (elegida === i && !div.contains(document.activeElement)) { elegida = -1; marcar(); actualizar(); } };
    div.addEventListener('pointerenter', elegir);
    div.addEventListener('focusin', elegir);
    div.addEventListener('pointerleave', soltar);
    div.addEventListener('focusout', () => setTimeout(soltar));
    q('button').addEventListener('click', () => { mapas[i] = identidad(); orientacion = 1; pintar(); actualizar(); });

    function pintar() {
      const m = mapas[i];
      // Mientras se arrastra la escala no cambia; al soltar, se aleja si alguna flecha quedó afuera.
      if (!moviendo) borde = Math.max(BORDE, 1.08 * Math.max(...['b', 'e1', 'e2'].flatMap(lugar).map(Math.abs)));
      const U = 150 / borde;
      q('.ejes').setAttribute('d', `M-150 0H150M0 -150V150M${-U} -4V4M${U} -4V4M-4 ${-U}H4M-4 ${U}H4`);
      q('.canonica').setAttribute('d', flecha(0, 0, U, 0) + flecha(0, 0, 0, -U));
      const P = ([x, y]) => [x * U, -y * U];
      const b = P(lugar('b')), p1 = P(lugar('e1')), p2 = P(lugar('e2'));
      q('path.e1').setAttribute('d', flecha(...b, ...p1));
      q('path.e2').setAttribute('d', flecha(...b, ...p2));
      q('.copia').setAttribute('points', FIGURAS[figura].map(([x, y]) =>
        P([m[0] * x + m[1] * y + m[4], m[2] * x + m[3] * y + m[5]]).map(v => v.toFixed(1)).join()).join(' '));
      for (const [c, p, otra] of [['.t1', p1, p2], ['.t2', p2, p1]]) {
        // La etiqueta va más allá de la punta, sin salirse del cuadro; si las puntas coinciden, se separan.
        const l = Math.hypot(p[0] - b[0], p[1] - b[1]), juntas = Math.hypot(p1[0] - p2[0], p1[1] - p2[1]) < 24;
        const ux = l > 1 ? (p[0] - b[0]) / l : (c === '.t1' ? 1 : 0), uy = l > 1 ? (p[1] - b[1]) / l : (c === '.t1' ? 0 : -1);
        const lim = v => Math.max(-134, Math.min(134, v));
        q(c).setAttribute('x', lim(p[0] + ux * 24 + (juntas ? (c === '.t1' ? 14 : -14) : 0)));
        q(c).setAttribute('y', lim(p[1] + uy * 24) + 7);
      }
      // La b va del lado opuesto a las flechas.
      const vx = 2 * b[0] - p1[0] - p2[0], vy = 2 * b[1] - p1[1] - p2[1], v = Math.hypot(vx, vy) || 1;
      q('.tb').setAttribute('x', b[0] + 22 * vx / v);
      q('.tb').setAttribute('y', b[1] + 22 * vy / v + 7);
      const datos = { b: [T.origenDe, m[4], m[5]], e1: ['e₁', m[0], m[2]], e2: ['e₂', m[1], m[3]] };
      for (const [cual, p] of [['b', b], ['e1', p1], ['e2', p2]]) {
        const g = q(`.manija.${cual}`), [nombre, x, y] = datos[cual];
        g.setAttribute('transform', `translate(${p[0]} ${p[1]})`);
        g.setAttribute('aria-label', T.manija(i + 1, nombre, par(x, y)));
      }
      q('.v1').textContent = `e₁ → ${par(m[0], m[2])}`;
      q('.v2').textContent = `e₂ → ${par(m[1], m[3])}`;
      const [g, h] = singulares(m);
      q('.vr').textContent = esSemejanza(m) ? `r${sub(i + 1)} = ${razon(g)}` : `σ₁ = ${num(g)}, σ₂ = ${num(h)}`.replace(', σ', espanol ? '; σ' : ', σ');
      q('.vb').textContent = `b = ${par(m[4], m[5])}`;
    }
    return { div, pintar };
  }
  const marcar = () => paneles.forEach((p, i) => p.div.classList.toggle('elegida', i === elegida));

  function armar() {
    elegida = -1;
    paneles = mapas.map((_, i) => crearPanel(i));
    $('paneles').replaceChildren(...paneles.map(p => p.div));
    paneles.forEach(p => p.pintar());
    $('cantidad').textContent = mapas.length;
    $('menos').disabled = mapas.length === 1;
    $('mas').disabled = mapas.length === MAX;
    actualizar();
  }

  // ---------- Controles ----------
  function parar() { clearTimeout(reloj); reloj = 0; $('marcha').textContent = T.marcha; }
  function marchar() {
    if (reloj) return parar();
    paso = 0; $('marcha').textContent = T.parar; dibujar(false);
    const seguir = () => {
      paso = paso >= 7 ? PASOS + 1 : paso + 1;  // después del paso 7 ya casi no se ven cambios
      dibujar(false);
      if (paso > PASOS) parar(); else reloj = setTimeout(seguir, 900);
    };
    reloj = setTimeout(seguir, 900);
  }
  $('marcha').addEventListener('click', marchar);
  $('paso').max = PASOS + 1;
  $('paso').addEventListener('input', () => { parar(); paso = Number($('paso').value); actualizar(); });
  $('menos').addEventListener('click', () => { mapas.pop(); armar(); });
  $('mas').addEventListener('click', () => { mapas.push(identidad()); armar(); });
  $('cero').addEventListener('click', () => { mapas = mapas.map(identidad); armar(); });
  document.querySelectorAll('[data-ejemplo]').forEach(b => b.addEventListener('click', () => {
    parar(); paso = PASOS + 1; mapas = centrar(EJEMPLOS[b.dataset.ejemplo]); armar();
  }));
  document.querySelectorAll('[name=figura]').forEach(r => {
    if (r.checked) figura = r.value;
    r.addEventListener('change', () => { figura = r.value; paneles.forEach(p => p.pintar()); actualizar(); });
  });

  armar();
  const tamano = new ResizeObserver(actualizar);
  tamano.observe(lienzo);
}
