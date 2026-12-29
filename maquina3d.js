// Máquina de transformaciones en R³, de la página divulgacion-3d.html.
// Cada transformación es T(p) = A p + b. Las tres flechas son las columnas de A y el punto del que salen es b.
// Se guarda como 12 números: las 9 entradas de A por filas y después las 3 de b.
// El dibujo grande se hace punto por punto en un lienzo común, sin bibliotecas.
{
  const $ = id => document.getElementById(id);
  const espanol = document.documentElement.lang.startsWith('es');
  const MAX = 20;             // cantidad máxima de transformaciones (la esponja de Menger usa 20)
  const PASOS = 10;           // último paso del control; el lugar siguiente es el punto fijo
  const TRIANGULOS = 130000;  // si un paso tiene más caras, se dibuja con puntos al azar
  const NUBE = 260000;        // puntos que se guardan para poder girar el dibujo
  const TOTAL = 3000000;      // puntos que se llegan a dibujar cuando la vista está quieta
  const BORDE = 1.7;          // medio lado de lo que muestra cada par de ejes

  const T = espanol ? {
    identidad: 'Todas las transformaciones son la identidad: la máquina no cambia nada y cualquier figura es un punto fijo. Achicá las flechas o elegí un ejemplo.',
    fijo: 'Punto fijo: si lo ponés en la máquina, sale igual.',
    origen: 'Las transformaciones son lineales y achican: el único punto fijo es el origen. Arrastrá los puntos b para separar las copias.',
    punto: 'El punto fijo es un solo punto.',
    agranda: i => `T${sub(i)} no achica, así que no hay un punto fijo garantizado. Se ve el paso ${pasoSinFijo()}.`,
    compuesta: () => `Al componer estas transformaciones se deja de achicar, así que no hay un punto fijo garantizado. Se ve el paso ${pasoSinFijo()}.`,
    duda: () => `No se pudo comprobar que estas transformaciones achiquen. Se ve el paso ${pasoSinFijo()}.`,
    paso: (n, c) => n === 0 ? 'Paso 0: la figura inicial' : `Paso ${n}: ${c.toLocaleString('es-AR')} ${c === 1 ? 'copia' : 'copias'}`,
    pasoFijo: 'Punto fijo', marcha: 'Poner en marcha', parar: 'Parar', volver: 'Volver a la identidad',
    sinDim: 'Aparece cuando hay un punto fijo garantizado.',
    dimPunto: 'El punto fijo es un solo punto, así que su dimensión es 0.',
    abierto: 'Las transformaciones son semejanzas y el programa comprobó la condición de abierto, así que la dimensión de K es exactamente s.',
    sinAbierto: 'Las transformaciones son semejanzas, pero el programa no pudo comprobar la condición de abierto. Si las copias se superponen, la dimensión puede ser menor que s. Lo seguro es que no es mayor.',
    afin: k => `Alguna transformación deforma las figuras, así que se usan los valores singulares. La suma recorre ${k === 1 ? 'las transformaciones' : `todas las composiciones A<sub>w</sub> de ${k} transformaciones`} y da una cota superior.`,
    casiTodo: ' Como todas las normas son menores que 1/2, para casi toda elección de los puntos b la dimensión de K es la dimensión de afinidad, el límite de estas cotas (o 3, si ese límite es mayor).',
    trivial: ' La cuenta da 3 o más, y ninguna figura del espacio tiene dimensión mayor que 3.',
    entrada: (i, f, c) => `T${i}, coordenada ${f} de ${c}`,
  } : {
    identidad: 'Every transformation is the identity: the machine changes nothing, and any shape is a fixed point. Shrink the arrows or pick an example.',
    fijo: 'Fixed point: feed it to the machine and it comes out unchanged.',
    origen: 'The transformations are linear and shrink: the only fixed point is the origin. Drag the b dots to pull the copies apart.',
    punto: 'The fixed point is a single point.',
    agranda: i => `T${sub(i)} does not shrink, so a fixed point is not guaranteed. Showing step ${pasoSinFijo()}.`,
    compuesta: () => `Composing these transformations stops shrinking, so a fixed point is not guaranteed. Showing step ${pasoSinFijo()}.`,
    duda: () => `Could not verify that these transformations shrink. Showing step ${pasoSinFijo()}.`,
    paso: (n, c) => n === 0 ? 'Step 0: the starting shape' : `Step ${n}: ${c.toLocaleString('en')} ${c === 1 ? 'copy' : 'copies'}`,
    pasoFijo: 'Fixed point', marcha: 'Run the machine', parar: 'Stop', volver: 'Back to the identity',
    sinDim: 'It appears when a fixed point is guaranteed.',
    dimPunto: 'The fixed point is a single point, so its dimension is 0.',
    abierto: 'The transformations are similarities and the program verified the open set condition, so the dimension of K is exactly s.',
    sinAbierto: 'The transformations are similarities, but the program could not verify the open set condition. If the copies overlap, the dimension may be smaller than s. What is certain is that it is not larger.',
    afin: k => `Some transformation distorts shapes, so singular values are used. The sum runs over ${k === 1 ? 'the transformations' : `all compositions A<sub>w</sub> of ${k} transformations`} and gives an upper bound.`,
    casiTodo: ' Since every norm is less than 1/2, for almost every choice of the dots b the dimension of K is the affinity dimension, the limit of these bounds (or 3, if that limit is larger).',
    trivial: ' The computation gives 3 or more, and no shape in space has dimension larger than 3.',
    entrada: (i, f, c) => `T${i}, ${f} coordinate of ${c}`,
  };
  const sub = i => [...String(i)].map(c => '₀₁₂₃₄₅₆₇₈₉'[c]).join('');
  const num = x => {
    const s = (Math.abs(x) < 0.005 ? 0 : x).toFixed(2).replace('-', '−');
    return espanol ? s.replace('.', ',') : s;
  };
  // Tres decimales solo cuando hacen falta: 0,5 se ve 0,50 y 1/3 se ve 0,333.
  const razon = r => { const t = (Math.round(r * 1000) / 1000).toFixed(3).replace(/0$/, ''); return espanol ? t.replace('.', ',') : t; };

  // ---------- Álgebra ----------
  const punto = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
  const cruz = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const mas = (u, v, t = 1) => [u[0] + t * v[0], u[1] + t * v[1], u[2] + t * v[2]];
  const largo = u => Math.hypot(u[0], u[1], u[2]);
  const por = (u, t) => [u[0] * t, u[1] * t, u[2] * t];

  const identidad = () => [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0];
  const lineal = (m, [x, y, z]) => [m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z];
  const aplicar = (m, p) => { const q = lineal(m, p); return [q[0] + m[9], q[1] + m[10], q[2] + m[11]]; };
  const traspuesta = (m, [x, y, z]) => [m[0] * x + m[3] * y + m[6] * z, m[1] * x + m[4] * y + m[7] * z, m[2] * x + m[5] * y + m[8] * z];
  const columna = (m, j) => [m[j], m[3 + j], m[6 + j]];
  const poner = (m, j, v) => { m[j] = v[0]; m[3 + j] = v[1]; m[6 + j] = v[2]; };
  const traslado = m => [m[9], m[10], m[11]];
  function componer(p, q) {
    const r = new Array(12);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r[3 * i + j] = p[3 * i] * q[j] + p[3 * i + 1] * q[3 + j] + p[3 * i + 2] * q[6 + j];
    const b = aplicar(p, traslado(q));
    r[9] = b[0]; r[10] = b[1]; r[11] = b[2];
    return r;
  }
  const det = m => punto(columna(m, 0), cruz(columna(m, 1), columna(m, 2)));

  // Valores singulares de A, de mayor a menor: raíces de los autovalores de AᵗA, con el método de Jacobi.
  function singulares(m) {
    const c = [0, 1, 2].map(j => columna(m, j)), S = c.map(u => c.map(v => punto(u, v)));
    for (let vuelta = 0; vuelta < 12; vuelta++) {
      if (Math.abs(S[0][1]) + Math.abs(S[0][2]) + Math.abs(S[1][2]) < 1e-17) break;
      for (const [p, q] of [[0, 1], [0, 2], [1, 2]]) {
        if (Math.abs(S[p][q]) < 1e-300) continue;
        const h = (S[q][q] - S[p][p]) / (2 * S[p][q]), t = (h < 0 ? -1 : 1) / (Math.abs(h) + Math.sqrt(h * h + 1));
        const co = 1 / Math.sqrt(t * t + 1), se = t * co;
        for (let k = 0; k < 3; k++) { const a = S[k][p], b = S[k][q]; S[k][p] = co * a - se * b; S[k][q] = se * a + co * b; }
        for (let k = 0; k < 3; k++) { const a = S[p][k], b = S[q][k]; S[p][k] = co * a - se * b; S[q][k] = se * a + co * b; }
      }
    }
    return [S[0][0], S[1][1], S[2][2]].map(v => Math.sqrt(Math.max(0, v))).sort((a, b) => b - a);
  }
  const norma = m => singulares(m)[0];
  // Radio espectral por la fórmula de Gelfand: raíz n-ésima de la norma de Aⁿ, con n = 2⁴⁰.
  function radio(m) {
    let p = [...m.slice(0, 9), 0, 0, 0], log = 0, peso = 1;
    for (let k = 0; k <= 40; k++) {
      let f = 0;
      for (let i = 0; i < 9; i++) f += p[i] * p[i];
      f = Math.sqrt(f);
      if (f < 1e-200) return 0;
      log += Math.log(f) * peso;
      for (let i = 0; i < 9; i++) p[i] /= f;
      if (k < 40) { p = componer(p, p); peso /= 2; }
    }
    return Math.exp(log);
  }

  // ---------- Figuras iniciales, adentro del cubo [-1, 1]³ ----------
  function caja([x0, y0, z0], [x1, y1, z1]) {
    const v = [];
    for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) v.push([x, y, z]);
    const caras = [[0, 1, 3, 2], [4, 5, 7, 6], [0, 1, 5, 4], [2, 3, 7, 6], [0, 2, 6, 4], [1, 3, 7, 5]];
    return {
      triangulos: caras.flatMap(([a, b, c, d]) => [[v[a], v[b], v[c]], [v[a], v[c], v[d]]]),
      lineas: [[0, 1, 3, 2, 0], [4, 5, 7, 6, 4], [0, 4], [1, 5], [2, 6], [3, 7]].map(l => l.map(i => v[i])),
    };
  }
  function tetraedro() {
    const v = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]];
    return { triangulos: [[0, 1, 2], [0, 1, 3], [0, 2, 3], [1, 2, 3]].map(c => c.map(i => v[i])), lineas: [[0, 1, 2, 3, 0], [0, 2], [1, 3]].map(l => l.map(i => v[i])) };
  }
  function esfera() {
    let ts = [];
    for (const x of [1, -1]) for (const y of [1, -1]) for (const z of [1, -1]) ts.push([[x, 0, 0], [0, y, 0], [0, 0, z]]);
    const medio = (a, b) => { const c = mas(a, b); return por(c, 1 / largo(c)); };
    for (let k = 0; k < 2; k++) ts = ts.flatMap(([a, b, c]) => {
      const d = medio(a, b), e = medio(b, c), f = medio(c, a);
      return [[a, d, f], [d, b, e], [f, e, c], [d, e, f]];
    });
    const aro = f => Array.from({ length: 33 }, (_, i) => f(Math.cos(i * Math.PI / 16), Math.sin(i * Math.PI / 16)));
    return { triangulos: ts, lineas: [aro((c, s) => [c, s, 0]), aro((c, s) => [c, 0, s]), aro((c, s) => [0, c, s])] };
  }
  function letra() {
    const g = .3;
    const barras = [[-.7, -1, -.25, 1], [-.25, -.2, .4, .2], [-.25, .6, .7, 1]].map(([y0, z0, y1, z1]) => caja([-g, y0, z0], [g, y1, z1]));
    const borde = [[-.7, -1], [-.25, -1], [-.25, -.2], [.4, -.2], [.4, .2], [-.25, .2], [-.25, .6], [.7, .6], [.7, 1], [-.7, 1], [-.7, -1]];
    return { triangulos: barras.flatMap(b => b.triangulos), lineas: [-g, g].map(x => borde.map(([y, z]) => [x, y, z])).concat(borde.slice(0, -1).map(([y, z]) => [[-g, y, z], [g, y, z]])) };
  }
  const FIGURAS = { cubo: caja([-1, -1, -1], [1, 1, 1]), tetraedro: tetraedro(), esfera: esfera(), letra: letra() };

  // ---------- Ejemplos. centrar() los lleva al cubo [-1, 1]³ ----------
  const escala = (r, b) => [r, 0, 0, 0, r, 0, 0, 0, r, ...b];
  const grilla = [0, 1, 2].flatMap(x => [0, 1, 2].flatMap(y => [0, 1, 2].map(z => [x, y, z])));
  function rama(r, inclinacion, vuelta) {
    const c = Math.cos(inclinacion), s = Math.sin(inclinacion), C = Math.cos(vuelta), S = Math.sin(vuelta);
    return [r * C * c, -r * S, r * C * s, r * S * c, r * C, r * S * s, -r * s, 0, r * c, 0, 0, 1];
  }
  const EJEMPLOS = {
    tetraedro: [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]].map(v => escala(.5, por(v, .5))),
    octaedro: [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].map(v => escala(.5, por(v, .5))),
    esponja: grilla.filter(v => v.filter(c => c === 1).length < 2).map(v => escala(1 / 3, por(v, 1 / 3))),
    cantor: grilla.filter(v => !v.includes(1)).map(v => escala(1 / 3, por(v, 1 / 3))),
    helecho: [[.85 * Math.cos(1), -.85 * Math.sin(1), 0, .85 * Math.sin(1), .85 * Math.cos(1), 0, 0, 0, .85, 0, 0, 1.6], [.3, 0, 0, 0, .2, -.2, 0, .2, .2, 0, 0, .8], [.3, 0, 0, 0, -.2, .2, 0, .2, .2, 0, 0, .8], [0, 0, 0, 0, 0, 0, 0, 0, .18, 0, 0, 0]],
    // Tres ramas y un tronco. El último número hace que el tronco llegue justo hasta donde salen las ramas.
    arbol: [0, 1, 2].map(k => rama(.6, .7, k * 2 * Math.PI / 3 + .3)).concat([[0, 0, 0, 0, 0, 0, 0, 0, .4402, 0, 0, 0]]),
  };

  let mapas = Array.from({ length: 4 }, identidad);
  let figura = 'cubo', paso = PASOS + 1, elegida = -1, reloj = 0;
  // Si no hay punto fijo se muestra un paso con una cantidad razonable de copias.
  const pasoSinFijo = () => mapas.length <= 6 ? 4 : mapas.length <= 12 ? 3 : 2;

  // ---------- Azar ----------
  function azar() {  // con semilla fija, para que el dibujo no titile
    let s = 20210314;
    return () => {
      s = s + 0x6D2B79F5 | 0;
      let z = Math.imul(s ^ s >>> 15, 1 | s);
      z = z + Math.imul(z ^ z >>> 7, 61 | z) ^ z;
      return ((z ^ z >>> 14) >>> 0) / 4294967296;
    };
  }
  function acumular(pesos, minimo) {
    const total = pesos.reduce((a, b) => a + b, 0) || 1, w = pesos.map(p => Math.max(p / total, minimo)), suma = w.reduce((a, b) => a + b, 0);
    let s = 0;
    return w.map(p => s += p / suma);
  }
  // Cada transformación se sortea según el área que puede tener la sombra de su copia.
  const cortesDe = ms => acumular(ms.map(m => { const [a, b] = singulares(m); return a * b; }), .03);
  const sortear = (cortes, u) => { let i = 0; while (i < cortes.length - 1 && u > cortes[i]) i++; return i; };

  // Un punto de K: el punto fijo de T1, al que se llega repitiendo T1.
  function semilla(ms) {
    let p = [0, 0, 0];
    for (let k = 0; k < 20000; k++) { const q = aplicar(ms[0], p), d = largo(mas(q, p, -1)); p = q; if (d < 1e-15) break; }
    return p;
  }
  // Devuelve una función que da cada vez más puntos del punto fijo.
  function generador(ms) {
    let [x, y, z] = semilla(ms);
    const u = azar(), cortes = cortesDe(ms);
    return cantidad => {
      const ps = new Float32Array(3 * cantidad), de = new Uint8Array(cantidad);
      for (let k = 0; k < cantidad; k++) {
        const i = sortear(cortes, u()), m = ms[i];
        const a = m[0] * x + m[1] * y + m[2] * z + m[9], b = m[3] * x + m[4] * y + m[5] * z + m[10];
        z = m[6] * x + m[7] * y + m[8] * z + m[11]; x = a; y = b;
        ps[3 * k] = x; ps[3 * k + 1] = y; ps[3 * k + 2] = z; de[k] = i;
      }
      return { ps, de };
    };
  }
  // Puntos del paso n: un punto al azar de la superficie inicial y n transformaciones al azar.
  function puntosPaso(ms, n, cantidad) {
    const u = azar(), cortes = cortesDe(ms), ts = FIGURAS[figura].triangulos;
    const areas = acumular(ts.map(([a, b, c]) => largo(cruz(mas(b, a, -1), mas(c, a, -1)))), 0);
    const ps = new Float32Array(3 * cantidad), de = new Uint8Array(cantidad);
    for (let k = 0; k < cantidad; k++) {
      const [a, b, c] = ts[sortear(areas, u())];
      let v = u(), w = u(), i = 0;
      if (v + w > 1) { v = 1 - v; w = 1 - w; }
      let p = mas(mas(a, mas(b, a, -1), v), mas(c, a, -1), w);
      for (let j = 0; j < n; j++) { i = sortear(cortes, u()); p = aplicar(ms[i], p); }
      ps.set(p, 3 * k); de[k] = i;
    }
    return { ps, de };
  }
  function copiasPaso(ms, n) {
    let lista = [{ m: identidad(), de: -1 }];
    for (let j = 0; j < n; j++) lista = lista.flatMap(p => ms.map((q, i) => ({ m: componer(p.m, q), de: p.de < 0 ? i : p.de })));
    return lista;
  }
  function extension(ps) {
    const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
    let radio2 = 0;
    for (let k = 0; k < ps.length; k += 3) {
      let r = 0;
      for (let j = 0; j < 3; j++) { const v = ps[k + j]; if (v < min[j]) min[j] = v; if (v > max[j]) max[j] = v; r += v * v; }
      if (r > radio2) radio2 = r;
    }
    return { min, max, lado: Math.max(...max.map((v, j) => v - min[j])), radio: Math.sqrt(radio2) };
  }
  function centrar(ms) {
    // El tamaño se estima con puntos y se redondea, para que las matrices queden con números simples.
    const { min, max, lado } = extension(generador(ms)(60000).ps), s = 2 / (Math.round(lado * 50) / 50);
    const c = por(mas(min, max), .5).map(v => Math.round(v * 50) / 50);
    return ms.map(m => [...m.slice(0, 9), ...por(mas(aplicar(m, c), c, -1), s)]);
  }

  // ---------- ¿Achican? ----------
  // Alcanza con que toda composición larga se parta en bloques de norma menor que 1.
  // Si alguna composición tiene radio espectral mayor o igual que 1, no hay garantía.
  function analizar(ms) {
    const I = identidad(), C = 1 - 1e-6;
    if (ms.every(m => m.every((v, i) => Math.abs(v - I[i]) < 1e-9))) return { tipo: 'identidad' };
    const malo = ms.findIndex(m => norma(m) >= C && radio(m) > C);
    if (malo >= 0) return { tipo: 'agranda', i: malo + 1 };
    let quedan = ms.filter(m => norma(m) >= C);
    for (let k = 0; quedan.length && k < 200; k++) {
      const nuevas = [];
      for (const p of quedan) for (const q of ms) {
        const r = componer(p, q);
        if (norma(r) < C) continue;
        if (radio(r) > C) return { tipo: 'compuesta' };
        nuevas.push(r);
      }
      if (nuevas.length > 800) return { tipo: 'duda' };
      quedan = nuevas;
    }
    return { tipo: quedan.length ? 'duda' : 'achica' };
  }

  // ---------- Dimensión ----------
  const esSemejanza = m => { const s = singulares(m); return s[0] > 1e-9 && s[0] - s[2] < 1e-6; };

  // Condición de abierto, con U = interior de la cápsula convexa de K, que siempre cumple T(U) ⊂ U.
  // Falta ver que las copias no se corten: para cada par se busca un plano que las separe.
  // Si no aparece, puede servir otra U u otro plano, así que "false" quiere decir "no se sabe".
  // Si K está en un plano o en una recta sirve lo mismo, engrosando U, siempre que la dirección no sea perpendicular a K.
  function abierto(ms, nube) {
    const rs = ms.map(m => Math.cbrt(Math.abs(det(m)))), p0 = semilla(ms);
    const { min, max } = extension(nube), c = por(mas(min, max), .5);
    // K está en la bola de centro c y radio R, porque cada T manda la bola adentro de sí misma.
    const R = Math.max(...ms.map((m, i) => largo(mas(aplicar(m, c), c, -1)) / (1 - rs[i])));
    // Máximo de u·x en K y un punto donde se alcanza. Los empates con la misma dirección se juntan.
    function apoyo(u) {
      let frente = [{ v: 0, u, m: identidad() }], mejor = -Infinity;
      for (let k = 0; k < 500; k++) {
        const sig = new Map();
        for (const e of frente) for (const m of ms) {
          const w = traspuesta(m, e.u), v = e.v + punto(e.u, traslado(m)), bajo = v + punto(w, p0), alto = v + punto(w, c) + R * largo(w);
          if (bajo > mejor) mejor = bajo;
          if (alto < mejor - 1e-10) continue;
          const l = largo(w), clave = w.map(x => Math.round(x / l * 1e7)).join() + '|' + Math.round(Math.log(l) * 1e6), otro = sig.get(clave);
          if (!otro || v > otro.v) sig.set(clave, { v, u: w, alto, m: componer(e.m, m) });
        }
        frente = [...sig.values()].filter(e => e.alto >= mejor - 1e-10);
        if (frente.length > 300) return null;
        if (R * largo(frente[0].u) < 1e-9) return { v: mejor, x: aplicar(frente[0].m, p0) };
      }
      return null;
    }
    const enCopia = (m, u) => { const a = apoyo(traspuesta(m, u)); return a && { v: a.v + punto(u, traslado(m)), x: aplicar(m, a.x) }; };
    function separa(A, B, u) {
      const l = largo(u);
      if (l < 1e-9) return null;
      u = por(u, 1 / l);
      const a = enCopia(A, por(u, -1)), b = enCopia(B, u), ancho = enCopia(A, u);
      if (!a || !b || !ancho) return null;
      return { si: -a.v - b.v > -1e-7 && ancho.v + a.v > 1e-6, x: a.x, y: b.x };
    }
    const ejes = [];
    for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) for (const z of [-1, 0, 1]) if (x || y || z) ejes.push([x, y, z]);
    const limite = performance.now() + 250;
    for (let i = 0; i < ms.length; i++) for (let j = 0; j < i; j++) {
      const A = ms[i], B = ms[j], centro = mas(aplicar(A, c), aplicar(B, c), -1);
      let hecho = false;
      // Primero, direcciones naturales; las más alineadas con los centros van antes.
      const dirs = [centro, ...ejes.map(e => [e, punto(e, centro) / largo(e)]).filter(e => e[1] > 0).sort((a, b) => b[1] - a[1]).map(e => e[0])];
      for (const u of dirs) { const r = separa(A, B, u); if (r && r.si) { hecho = true; break; } if (performance.now() > limite) return false; }
      // Si no, se acercan dos puntos de las copias hasta que su diferencia dé la dirección (Frank-Wolfe).
      let w = centro;
      for (let k = 0; k < 60 && !hecho; k++) {
        const r = separa(A, B, w);
        if (!r || performance.now() > limite) return false;
        if (r.si) { hecho = true; break; }
        const d = mas(mas(r.x, r.y, -1), w, -1), t = Math.min(1, Math.max(0, -punto(w, d) / (punto(d, d) || 1)));
        if (t < 1e-9) return false;
        w = mas(w, d, t);
      }
      if (!hecho) return false;
    }
    return true;
  }

  function despejar(suma, tope) {
    let a = 0;
    while (a <= tope && suma(a + .02) >= 1) a += .02;
    if (a > tope) return Infinity;
    let b = a + .02;
    for (let k = 0; k < 40; k++) { const c = (a + b) / 2; if (suma(c) >= 1) a = c; else b = c; }
    return b;
  }
  function dimension(todas, unPunto, nube) {
    const ms = todas.filter((m, i) => !todas.slice(0, i).some(q => q.every((v, j) => Math.abs(v - m[j]) < 1e-9)));
    if (unPunto) return { caso: 'punto', s: 0 };
    if (ms.every(esSemejanza)) {
      const rs = ms.map(m => Math.cbrt(Math.abs(det(m))));
      return { caso: 'semejanzas', rs, s: despejar(s => rs.reduce((t, r) => t + r ** s, 0), 90), exacta: abierto(ms, nube) };
    }
    let palabras = [identidad()], mejor = Infinity, k0 = 1;
    for (let k = 1; palabras.length * ms.length <= 4096 && k <= 40; k++) {
      palabras = palabras.flatMap(p => ms.map(q => componer(p, q)));
      const vs = palabras.map(singulares);
      const phi = s => vs.reduce((t, [f, g, h]) => t + (s <= 1 ? f ** s : s <= 2 ? f * g ** (s - 1) : f * g * h ** (s - 2)), 0);
      const raiz = despejar(phi, 2.98);
      if (raiz < mejor) { mejor = raiz; k0 = k; }
    }
    return { caso: 'afin', s: mejor, largo: k0, chicas: ms.every(m => norma(m) < .5 && Math.abs(det(m)) > 1e-9) };
  }
  function mostrarDimension(estado, unPunto, nube) {
    const S = '<sup><i>s</i></sup>', arriba = x => num(Math.ceil(x * 100 - 1e-6) / 100);
    let corta = '', cuenta = '', texto = T.sinDim;
    if (estado.tipo === 'achica') {
      const d = dimension(mapas, unPunto, nube);
      if (d.caso === 'punto') { corta = 'dim K = 0'; texto = T.dimPunto; }
      else if (d.caso === 'semejanzas') {
        const n = d.rs.length, iguales = d.rs.every(r => Math.abs(r - d.rs[0]) < 1e-6);
        const suma = iguales && n > 4 ? `${n} · ${razon(d.rs[0])}${S}` : d.rs.map(r => razon(r) + S).join(' + ');
        cuenta = `<p>${suma} = 1</p><p><i>s</i> ${iguales ? `= log ${n} / log(1/${razon(d.rs[0])}) ` : ''}≈ ${num(d.s)}</p>`;
        corta = d.exacta ? `dim K = s ≈ ${num(d.s)}` : `dim K ≤ ${arriba(Math.min(d.s, 3))}`;
        texto = (d.exacta ? T.abierto : T.sinAbierto) + (!d.exacta && d.s >= 3 - 1e-6 ? T.trivial : '');
      } else {
        const hay = d.s < 3;
        cuenta = `<p>∑ φ${S}(A<sub>w</sub>) = 1</p>` + (hay ? `<p><i>s</i> ≈ ${num(d.s)}</p>` : '');
        corta = `dim K ≤ ${hay ? arriba(d.s) : 3}`;
        texto = T.afin(d.largo) + (hay ? '' : T.trivial) + (d.chicas ? T.casiTodo : '');
      }
    }
    $('dim').textContent = $('dim-corta').textContent = corta;
    $('dim-cuenta').innerHTML = cuenta;
    $('dim-texto').innerHTML = texto;
  }

  // ---------- Cámara, compartida por el dibujo grande y todos los ejes ----------
  const camara = { giro: .55, alto: .36, zoom: 1 };
  let derecha, arriba, frente;  // base ortonormal: hacia la derecha, hacia arriba y hacia quien mira
  function orientar() {
    const c = Math.cos(camara.giro), s = Math.sin(camara.giro), C = Math.cos(camara.alto), S = Math.sin(camara.alto);
    derecha = [-s, c, 0]; arriba = [-S * c, -S * s, C]; frente = [C * c, C * s, S];
  }
  function girar(dx, dy) {
    camara.giro -= dx; camara.alto = Math.max(-1.5, Math.min(1.5, camara.alto + dy));
    orientar(); paneles.forEach(p => p.pintar()); verRapido();
  }

  // ---------- Dibujo grande ----------
  const lienzo = $('resultado'), ctx = lienzo.getContext('2d');
  const capa = document.createElement('canvas'), ctxCapa = capa.getContext('2d');
  const color = (v, el) => getComputedStyle(el || document.documentElement).getPropertyValue(v).trim();
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const LINEA = color('--linea'), CREMA = rgb(color('--hilo')), MARCA = rgb(color('--marca', $('maquina'))), FONDO = rgb(color('--portada'));
  let lado = 0, prof, tono, luz, imagen;  // por píxel: profundidad, de qué copia es y cuánta luz recibe
  let escena = null, medio = 1.75, cuadro = 0, fino = 0;

  function limpiar() {
    const l = Math.min(760, Math.round(lienzo.clientWidth * Math.min(devicePixelRatio || 1, 2)));
    if (!l) return false;
    if (l !== lado) {
      lado = lienzo.width = lienzo.height = capa.width = capa.height = l;
      prof = new Float32Array(l * l); tono = new Uint8Array(l * l); luz = new Uint8Array(l * l); imagen = ctxCapa.createImageData(l, l);
    }
    prof.fill(-1e9);
    return true;
  }
  function echarPuntos({ ps, de }, cantidad) {
    const [r0, r1] = derecha, [a0, a1, a2] = arriba, [f0, f1, f2] = frente, k = lado / (2 * medio) * camara.zoom, D = 5 * medio, c = lado / 2;
    for (let j = 0; j < cantidad; j++) {
      const x = ps[3 * j], y = ps[3 * j + 1], z = ps[3 * j + 2], d = f0 * x + f1 * y + f2 * z, e = k * D / (D - d);
      const px = c + e * (r0 * x + r1 * y) | 0, py = c - e * (a0 * x + a1 * y + a2 * z) | 0;
      if (px < 0 || py < 0 || px >= lado - 1 || py >= lado - 1) continue;
      const t = de[j] === elegida ? 1 : 0, o = py * lado + px;
      // Cada punto ocupa 2 x 2 píxeles, para que no queden agujeros.
      if (d > prof[o]) { prof[o] = d; tono[o] = t; luz[o] = 255; }
      if (d > prof[o + 1]) { prof[o + 1] = d; tono[o + 1] = t; luz[o + 1] = 255; }
      if (d > prof[o + lado]) { prof[o + lado] = d; tono[o + lado] = t; luz[o + lado] = 255; }
      if (d > prof[o + lado + 1]) { prof[o + lado + 1] = d; tono[o + lado + 1] = t; luz[o + lado + 1] = 255; }
    }
  }
  function echarCopias(copias) {
    const k = lado / (2 * medio) * camara.zoom, D = 5 * medio, c = lado / 2, ts = FIGURAS[figura].triangulos;
    const SOL = [.35, .55, .76];
    for (const { m, de } of copias) {
      const t = elegida >= 0 && de === elegida ? 1 : 0;
      for (const tri of ts) {
        const v = tri.map(p => { const q = aplicar(m, p); return [punto(q, derecha), punto(q, arriba), punto(q, frente)]; });
        const n = cruz(mas(v[1], v[0], -1), mas(v[2], v[0], -1)), l = largo(n) || 1, g = n[2] < 0 ? -1 : 1;
        const L = Math.round(255 * Math.min(1, .5 + .55 * Math.max(0, g * punto(n, SOL) / l)));
        const [A, B, C] = v.map(([x, y, z]) => { const e = k * D / (D - z); return [c + e * x, c - e * y, z]; });
        const area = (B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1]);
        const x0 = Math.max(0, Math.floor(Math.min(A[0], B[0], C[0]))), x1 = Math.min(lado - 1, Math.ceil(Math.max(A[0], B[0], C[0])));
        const y0 = Math.max(0, Math.floor(Math.min(A[1], B[1], C[1]))), y1 = Math.min(lado - 1, Math.ceil(Math.max(A[1], B[1], C[1])));
        // Una copia aplastada o más chica que un píxel se dibuja como puntos sobre sus lados.
        if (Math.abs(area) < 1.5) {
          for (const [P, Q] of [[A, B], [B, C], [C, A]]) {
            const pasos = Math.min(2 * lado, Math.ceil(Math.hypot(Q[0] - P[0], Q[1] - P[1]))) || 1;
            for (let j = 0; j <= pasos; j++) {
              const px = P[0] + (Q[0] - P[0]) * j / pasos | 0, py = P[1] + (Q[1] - P[1]) * j / pasos | 0, z = P[2] + (Q[2] - P[2]) * j / pasos;
              if (px < 0 || py < 0 || px >= lado || py >= lado) continue;
              const o = py * lado + px;
              if (z > prof[o]) { prof[o] = z; tono[o] = t; luz[o] = L; }
            }
          }
          continue;
        }
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const X = x + .5, Y = y + .5;
          const b = ((X - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (Y - A[1])) / area, w = ((B[0] - A[0]) * (Y - A[1]) - (X - A[0]) * (B[1] - A[1])) / area;
          if (b < 0 || w < 0 || b + w > 1) continue;
          const z = A[2] + b * (B[2] - A[2]) + w * (C[2] - A[2]), o = y * lado + x;
          if (z > prof[o]) { prof[o] = z; tono[o] = t; luz[o] = L; }
        }
      }
    }
  }
  // Oscurece lo que está lejos y lo que tiene algo más cercano al lado: así se lee el volumen.
  function revelar(marcador) {
    const d = imagen.data, S = lado, fuerza = 5 / medio * Math.sqrt(camara.zoom), alcance = Math.max(.3, escena.radio);
    for (let y = 0, o = 0; y < S; y++) for (let x = 0; x < S; x++, o++) {
      const z = prof[o], q = 4 * o;
      if (z < -1e8) { d[q + 3] = 0; continue; }
      let hueco = 0;
      for (const n of [x > 1 ? o - 2 : o, x < S - 2 ? o + 2 : o, y > 1 ? o - 2 * S : o, y < S - 2 ? o + 2 * S : o]) {
        const h = prof[n] - z;
        if (h > 0) hueco += h < .25 ? h : .25;
      }
      const cerca = Math.max(0, Math.min(1, .5 + z / (2 * alcance)));
      const f = (.5 + .5 * cerca) * Math.exp(-fuerza * hueco) * luz[o] / 255, c = tono[o] ? MARCA : CREMA;
      d[q] = FONDO[0] + (c[0] - FONDO[0]) * f; d[q + 1] = FONDO[1] + (c[1] - FONDO[1]) * f; d[q + 2] = FONDO[2] + (c[2] - FONDO[2]) * f; d[q + 3] = 255;
    }
    ctxCapa.putImageData(imagen, 0, 0);
    ctx.clearRect(0, 0, S, S);
    const k = S / (2 * medio) * camara.zoom, D = 5 * medio;
    const pantalla = p => { const e = k * D / (D - punto(p, frente)); return [S / 2 + e * punto(p, derecha), S / 2 - e * punto(p, arriba)]; };
    ctx.strokeStyle = LINEA; ctx.fillStyle = LINEA; ctx.lineWidth = S / 500; ctx.font = `italic ${S / 26}px "STIX Two Text", Georgia, serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ['x', 'y', 'z'].forEach((n, j) => {
      const e = [0, 0, 0]; e[j] = 1.35;
      const a = pantalla(por(e, -1)), b = pantalla(e), t = pantalla(por(e, 1.09));
      ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke(); ctx.fillText(n, ...t);
    });
    ctx.drawImage(capa, 0, 0);
    if (marcador) { ctx.fillStyle = `rgb(${CREMA})`; ctx.beginPath(); ctx.arc(...pantalla(marcador), S / 70, 0, 7); ctx.fill(); }
  }

  // Arma lo que hay que dibujar: una nube de puntos o una lista de copias.
  function armarEscena(rapido) {
    const estado = analizar(mapas), fijo = paso > PASOS, n = !fijo ? paso : estado.tipo === 'identidad' ? 0 : pasoSinFijo();
    const copias = mapas.length ** n;
    escena = { estado, fijo, copias: null, nube: null, mas: null, marcador: null, radio: 1 };
    let ps;
    if (fijo && estado.tipo === 'achica') {
      const dar = generador(mapas);
      escena.nube = dar(rapido ? 70000 : NUBE); ps = escena.nube.ps; escena.mas = rapido ? null : dar;
    } else if (copias * FIGURAS[figura].triangulos.length <= (rapido ? TRIANGULOS / 4 : TRIANGULOS)) {
      escena.copias = copiasPaso(mapas, n);
      const vs = FIGURAS[figura].lineas.flat();
      const saltar = Math.max(1, Math.floor(escena.copias.length * vs.length / 60000));
      ps = [];
      escena.copias.forEach(({ m }, i) => { if (i % saltar === 0) for (const v of vs) ps.push(...aplicar(m, v)); });
    } else { escena.nube = puntosPaso(mapas, n, rapido ? 50000 : NUBE); ps = escena.nube.ps; }
    const e = extension(ps);
    escena.radio = Math.min(e.radio, 1e6);
    if (fijo && estado.tipo === 'achica' && e.lado < .01) { escena.marcador = [ps[0], ps[1], ps[2]]; escena.mas = null; }
    medio = Math.max(1.75, escena.radio * 1.03);

    const lineales = mapas.every(m => largo(traslado(m)) < 1e-9), tipo = estado.tipo;
    const texto = !fijo ? T.paso(paso, copias)
      : tipo === 'achica' ? (escena.marcador ? (lineales ? T.origen : T.punto) : T.fijo)
      : tipo === 'identidad' ? T.identidad : tipo === 'agranda' ? T.agranda(estado.i) : T[tipo]();
    if ($('estado').textContent !== texto) $('estado').textContent = texto;
    $('paso').value = paso;
    $('paso').setAttribute('aria-valuetext', fijo ? T.pasoFijo : T.paso(paso, copias));
    if (!rapido) {
      let nube = fijo ? ps : null, unPunto = !!escena.marcador;
      if (!fijo && tipo === 'achica') { nube = generador(mapas)(5000).ps; unPunto = extension(nube).lado < .01; }
      mostrarDimension(estado, unPunto, nube);
    }
  }
  function ver(puntos = Infinity) {
    if (!escena || !limpiar()) return;
    if (escena.copias) echarCopias(escena.copias);
    else if (!escena.marcador) echarPuntos(escena.nube, Math.min(puntos, escena.nube.de.length));
    revelar(escena.marcador);
  }
  // Con la vista quieta se van sumando puntos nuevos, y el dibujo gana detalle.
  let hechos = 0;
  function detallar() {
    if (!escena.mas || hechos >= TOTAL || $('girar').checked) return;
    echarPuntos(escena.mas(200000), 200000);
    hechos += 200000;
    revelar(null);
    cuadro = requestAnimationFrame(detallar);
  }
  function completo() { cancelAnimationFrame(cuadro); armarEscena(false); ver(); hechos = NUBE; cuadro = requestAnimationFrame(detallar); }
  // Cambió una transformación: primero un dibujo liviano y, al parar, el completo.
  function actualizar() {
    cancelAnimationFrame(cuadro); clearTimeout(fino);
    cuadro = requestAnimationFrame(() => { armarEscena(true); ver(); });
    fino = setTimeout(completo, 180);
  }
  // Cambió solo la cámara o la copia elegida: la escena es la misma.
  let espera = 0;
  function verRapido() {
    cancelAnimationFrame(cuadro); clearTimeout(espera);
    cuadro = requestAnimationFrame(() => ver(180000));
    espera = setTimeout(() => { cancelAnimationFrame(cuadro); ver(); hechos = NUBE; detallar(); }, 180);
  }

  // ---------- Los ejes de cada transformación ----------
  let paneles = [];
  const flecha = ([x0, y0], [x1, y1]) => {
    const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy);
    if (l < 1) return '';
    const p = Math.min(17, l), ux = dx / l, uy = dy / l, bx = x1 - ux * p, by = y1 - uy * p, a = p * .5;
    return `M${x0} ${y0}L${bx} ${by}M${x1} ${y1}L${bx - uy * a} ${by + ux * a}L${bx + uy * a} ${by - ux * a}Z`;
  };
  const EJES = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], COL = ['e₁', 'e₂', 'e₃', 'b'];

  // Con "solo semejanzas", las otras dos flechas giran y cambian de largo junto con la que se movió.
  function acomodar(m, j, v, vieja, signo) {
    const l = largo(v), k = (j + 1) % 3, h = (j + 2) % 3;
    poner(m, j, v);
    if (l < 1e-9) { poner(m, k, [0, 0, 0]); poner(m, h, [0, 0, 0]); return; }
    const n = por(v, 1 / l), lv = largo(vieja);
    let w = columna(m, k);
    if (lv > 1e-9) {  // rotación más corta que lleva la flecha vieja a la nueva
      const a = por(vieja, 1 / lv), eje = cruz(a, n), c = punto(a, n);
      if (c > -.999) w = mas(mas(por(w, c), cruz(eje, w)), eje, punto(eje, w) / (1 + c));
    }
    w = mas(w, n, -punto(w, n));
    if (largo(w) < 1e-6) { const e = EJES[[0, 1, 2].sort((p, q) => Math.abs(n[p]) - Math.abs(n[q]))[0]]; w = mas(e, n, -punto(e, n)); }
    w = por(w, 1 / largo(w));
    poner(m, k, por(w, l)); poner(m, h, por(cruz(n, w), l * signo));
  }

  function crearPanel(i) {
    const div = document.createElement('article');
    div.className = 'panel';
    div.innerHTML = `<h3>T${sub(i + 1)}</h3>
      <svg viewBox="-150 -150 300 300">
        <path class="ejes"/><path class="copia"/><path class="canonica"/><path class="guia"/>
        <path class="e1"/><path class="e2"/><path class="e3"/>
        <text class="t1">e₁</text><text class="t2">e₂</text><text class="t3">e₃</text><text class="tb">b</text>
        ${['b', 'e1', 'e2', 'e3'].map((q, k) => `<g class="manija ${q}" data-q="${k - 1}"><circle r="22"/><circle r="8"/></g>`).join('')}
      </svg>
      <div class="matriz">${COL.map((c, j) => `<span class="${j < 3 ? 'v' + (j + 1) : 'vb'}">${c}</span>`).join('')}${
        [0, 1, 2].map(f => COL.map((c, j) => `<input type="text" inputmode="decimal" autocomplete="off" data-f="${f}" data-j="${j}" aria-label="${T.entrada(i + 1, 'xyz'[f], c)}">`).join('')).join('')}</div>
      <p class="valores"><span class="vr"></span></p>
      <button type="button">${T.volver}</button>`;
    const q = s => div.querySelector(s), svg = q('svg'), campos = [...div.querySelectorAll('.matriz input')];
    let borde = BORDE, moviendo = false, guia = null, signo = det(mapas[i]) < 0 ? -1 : 1;

    // j = -1 es el punto b; j = 0, 1, 2 son las puntas de las flechas.
    const lugar = j => j < 0 ? traslado(mapas[i]) : mas(traslado(mapas[i]), columna(mapas[i], j));
    function mover(j, p) {
      const m = mapas[i];
      if (j < 0) [m[9], m[10], m[11]] = p;
      else {
        const v = mas(p, traslado(m), -1);
        if ($('semejanzas').checked) acomodar(m, j, v, columna(m, j), signo);
        else { poner(m, j, v); if (Math.abs(det(m)) > 1e-9) signo = Math.sign(det(m)); }
      }
      pintar(); actualizar();
    }
    const redondear = v => { const c = Math.round(v * 2) / 2; return Math.abs(v - c) < .03 ? c : Math.round(v * 100) / 100; };
    const posicion = ev => {
      const r = svg.getBoundingClientRect();
      return [((ev.clientX - r.left) / r.width - .5) * 2 * borde, (.5 - (ev.clientY - r.top) / r.height) * 2 * borde];
    };
    const plano = p => [punto(p, derecha), punto(p, arriba)];

    div.querySelectorAll('.manija').forEach(g => {
      const j = Number(g.dataset.q);
      let inicio = null;
      g.addEventListener('pointerdown', ev => {
        if (ev.button) return;
        ev.stopPropagation(); ev.preventDefault();
        const p = lugar(j), s = plano(p), c = posicion(ev), b = traslado(mapas[i]), v = columna(mapas[i], Math.max(j, 0));
        // Rectas a las que se pega: las paralelas a los ejes y, para una flecha, también la suya.
        const dirs = j >= 0 && largo(v) > .02 ? [por(v, 1 / largo(v)), ...EJES] : EJES;
        inicio = { corr: [s[0] - c[0], s[1] - c[1]], fondo: punto(p, frente), base: j < 0 ? p : b, dirs };
        moviendo = true; g.setPointerCapture(ev.pointerId);
      });
      g.addEventListener('pointermove', ev => {
        if (!inicio) return;
        const c = posicion(ev), lim = v => Math.max(-borde * .97, Math.min(borde * .97, v));
        const s = [lim(c[0] + inicio.corr[0]), lim(c[1] + inicio.corr[1])], o = plano(inicio.base);
        let mejor = { dist: .055 * borde, p: null };
        for (const d of inicio.dirs) {
          const e = plano(d), n2 = e[0] ** 2 + e[1] ** 2;
          if (n2 < .03) continue;  // la recta apunta casi a quien mira
          const t = ((s[0] - o[0]) * e[0] + (s[1] - o[1]) * e[1]) / n2, dist = Math.hypot(o[0] + t * e[0] - s[0], o[1] + t * e[1] - s[1]);
          if (dist < mejor.dist - 1e-9) {
            // Sobre una recta paralela a un eje se redondea la coordenada; sobre otra recta, el largo.
            const eje = d.findIndex(x => Math.abs(Math.abs(x) - 1) < 1e-9);
            const cero = eje >= 0 && j < 0 ? inicio.base[eje] * d[eje] : 0;
            mejor = { dist, d, p: mas(inicio.base, d, redondear(t + cero) - cero) };
          }
        }
        guia = mejor.p ? [inicio.base, mejor.d] : null;
        // Si no está cerca de ninguna recta, se mueve en el plano de la pantalla.
        const libre = () => {
          const p = mas(mas(por(derecha, s[0]), arriba, s[1]), frente, inicio.fondo), b = j < 0 ? [0, 0, 0] : inicio.base;
          return mas(b, mas(p, b, -1).map(redondear));
        };
        mover(j, mejor.p || libre());
      });
      for (const fin of ['pointerup', 'pointercancel']) g.addEventListener(fin, () => { if (inicio) { inicio = null; moviendo = false; guia = null; pintar(); } });
    });
    arrastrarVista(svg);

    campos.forEach(campo => campo.addEventListener('change', () => {
      const v = parseFloat(campo.value.replace('−', '-').replace(',', '.')), f = Number(campo.dataset.f), j = Number(campo.dataset.j);
      campo.dataset.listo = '1';
      if (!Number.isFinite(v)) return pintar();
      const x = Math.max(-3, Math.min(3, v)), p = j === 3 ? traslado(mapas[i]) : columna(mapas[i], j);
      p[f] = x;
      mover(j === 3 ? -1 : j, j === 3 ? p : mas(traslado(mapas[i]), p));
    }));
    campos.forEach(campo => {
      campo.addEventListener('input', () => { delete campo.dataset.listo; });
      campo.addEventListener('focus', () => campo.select());
    });

    const elegir = () => { if (elegida !== i) { elegida = i; marcar(); verRapido(); } };
    const soltar = () => { if (elegida === i && !moviendo && !div.contains(document.activeElement)) { elegida = -1; marcar(); verRapido(); } };
    div.addEventListener('pointerenter', elegir);
    div.addEventListener('focusin', elegir);
    div.addEventListener('pointerleave', soltar);
    div.addEventListener('focusout', () => setTimeout(soltar));
    q('button').addEventListener('click', () => { mapas[i] = identidad(); signo = 1; pintar(); actualizar(); });

    function pintar() {
      const m = mapas[i], ps = [-1, 0, 1, 2].map(lugar);
      if (!moviendo) borde = Math.max(BORDE, 1.08 * Math.max(...ps.map(largo)));
      const U = 150 / borde, P = p => [U * punto(p, derecha), -U * punto(p, arriba)], txt = p => P(p).map(v => v.toFixed(1)).join(' ');
      q('.ejes').setAttribute('d', EJES.map(e => `M${txt(por(e, -1.3))}L${txt(por(e, 1.3))}`).join(''));
      q('.canonica').setAttribute('d', EJES.map(e => flecha([0, 0], P(e))).join(''));
      q('.guia').setAttribute('d', guia ? `M${txt(mas(guia[0], guia[1], -6))}L${txt(mas(guia[0], guia[1], 6))}` : '');
      q('.copia').setAttribute('d', FIGURAS[figura].lineas.map(l => 'M' + l.map(p => txt(aplicar(m, p))).join('L')).join(''));
      const s = ps.map(P), b = s[0], lim = v => Math.max(-134, Math.min(134, v));
      let vx = 0, vy = 0;
      for (let j = 1; j < 4; j++) {
        q(`path.e${j}`).setAttribute('d', flecha(b, s[j]));
        const dx = s[j][0] - b[0], dy = s[j][1] - b[1], l = Math.hypot(dx, dy) || 1;
        vx -= dx / l; vy -= dy / l;
        q(`.t${j}`).setAttribute('x', lim(s[j][0] + 22 * dx / l)); q(`.t${j}`).setAttribute('y', lim(s[j][1] + 22 * dy / l) + 7);
      }
      const l = Math.hypot(vx, vy);
      q('.tb').setAttribute('x', lim(b[0] + (l > .1 ? 20 * vx / l : 16))); q('.tb').setAttribute('y', lim(b[1] + (l > .1 ? 20 * vy / l : 16)) + 7);
      div.querySelectorAll('.manija').forEach((g, k) => g.setAttribute('transform', `translate(${s[k][0]} ${s[k][1]})`));
      for (const campo of campos) {
        if (campo === document.activeElement && !campo.dataset.listo) continue;
        const f = Number(campo.dataset.f), j = Number(campo.dataset.j);
        campo.value = num(j === 3 ? m[9 + f] : m[3 * f + j]);
      }
      const sv = singulares(m);
      q('.vr').textContent = esSemejanza(m) ? `r${sub(i + 1)} = ${razon(sv[0])}` : sv.map((v, k) => `σ${sub(k + 1)} = ${num(v)}`).join(espanol ? '; ' : ', ');
    }
    return { div, pintar };
  }
  const marcar = () => paneles.forEach((p, i) => p.div.classList.toggle('elegida', i === elegida));

  // Arrastrar el fondo de cualquier dibujo gira todos a la vez.
  function arrastrarVista(el) {
    let antes = null;
    el.addEventListener('pointerdown', ev => { if (!ev.button) { antes = [ev.clientX, ev.clientY]; el.setPointerCapture(ev.pointerId); } });
    el.addEventListener('pointermove', ev => {
      if (!antes) return;
      girar((ev.clientX - antes[0]) * .009, (ev.clientY - antes[1]) * .009);
      antes = [ev.clientX, ev.clientY];
    });
    for (const fin of ['pointerup', 'pointercancel']) el.addEventListener(fin, () => { antes = null; });
  }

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
    paso = 0; $('marcha').textContent = T.parar; clearTimeout(fino); completo();
    const seguir = () => {
      paso = paso >= 6 ? PASOS + 1 : paso + 1;  // después del paso 6 ya casi no se ven cambios
      completo();
      if (paso > PASOS) parar(); else reloj = setTimeout(seguir, 1000);
    };
    reloj = setTimeout(seguir, 1000);
  }
  $('marcha').addEventListener('click', marchar);
  $('paso').max = PASOS + 1;
  $('paso').addEventListener('input', () => { parar(); paso = Number($('paso').value); actualizar(); });
  $('menos').addEventListener('click', () => { mapas.pop(); armar(); });
  $('mas').addEventListener('click', () => { mapas.push(identidad()); armar(); });
  $('cero').addEventListener('click', () => { mapas = mapas.map(identidad); armar(); });
  $('zoom').addEventListener('input', () => { camara.zoom = Number($('zoom').value); verRapido(); });
  document.querySelectorAll('[data-ejemplo]').forEach(b => b.addEventListener('click', () => {
    parar(); paso = PASOS + 1; const ms = EJEMPLOS[b.dataset.ejemplo];
    // El tetraedro y el octaedro ya están centrados.
    mapas = ['tetraedro', 'octaedro'].includes(b.dataset.ejemplo) ? ms.map(m => [...m]) : centrar(ms);
    armar();
  }));
  document.querySelectorAll('[name=figura]').forEach(r => {
    if (r.checked) figura = r.value;
    r.addEventListener('change', () => { figura = r.value; paneles.forEach(p => p.pintar()); actualizar(); });
  });
  arrastrarVista(lienzo);
  lienzo.addEventListener('keydown', ev => {
    const d = { ArrowLeft: [-.1, 0], ArrowRight: [.1, 0], ArrowUp: [0, -.1], ArrowDown: [0, .1] }[ev.key];
    if (d) { ev.preventDefault(); girar(...d); }
  });
  let antes = 0;
  function rotar(t) {
    if (!$('girar').checked) { antes = 0; verRapido(); return; }
    if (antes) {
      camara.giro += Math.min(60, t - antes) * .0005; orientar();
      paneles.forEach(p => p.pintar());
      if (escena) ver(150000);
    }
    antes = t;
    requestAnimationFrame(rotar);
  }
  $('girar').addEventListener('change', () => { if ($('girar').checked) requestAnimationFrame(rotar); });

  orientar();
  armar();
  const tamano = new ResizeObserver(() => { if (escena) verRapido(); });
  tamano.observe(lienzo);
}
