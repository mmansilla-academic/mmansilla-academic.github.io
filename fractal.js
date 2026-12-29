// Fractal de la sección Divulgación: una familia de copos de Koch que depende de un ángulo.
// En cada paso, cada segmento se reemplaza por cuatro más cortos, con un pico de ángulo t.
// La razón es r = 1 / (2 + 2 cos t), así que la dimensión del borde es log 4 / log(2 + 2 cos t):
// 1 si t = 0 (triángulo), 1,26 si t = 60 grados (copo de Koch) y 2 si t = 90 grados.
{
  const svg = document.getElementById('copo');
  const control = document.getElementById('angulo');
  const salida = document.getElementById('dimension');
  const espanol = document.documentElement.lang.startsWith('es');
  const PASOS = 6, LADO = 210, CX = 150, CY = 128;

  function dibujar() {
    const grados = Number(control.value), t = grados * Math.PI / 180;
    const r = 1 / (2 + 2 * Math.cos(t)), cos = Math.cos(t), sen = Math.sin(t);
    const puntos = [];

    // Recorre el segmento que sale de (x, y) con dirección (dx, dy).
    function curva(x, y, dx, dy, paso) {
      if (paso === 0) { puntos.push(x.toFixed(1) + ' ' + y.toFixed(1)); return; }
      const ax = dx * r, ay = dy * r;
      const sx = ax * cos + ay * sen, sy = ay * cos - ax * sen;  // sube
      const bx = ax * cos - ay * sen, by = ay * cos + ax * sen;  // baja
      curva(x, y, ax, ay, paso - 1);
      curva(x + ax, y + ay, sx, sy, paso - 1);
      curva(x + ax + sx, y + ay + sy, bx, by, paso - 1);
      curva(x + dx - ax, y + dy - ay, ax, ay, paso - 1);
    }

    const R = LADO / Math.sqrt(3);
    const v = [-90, 30, 150].map(g => [CX + R * Math.cos(g * Math.PI / 180), CY + R * Math.sin(g * Math.PI / 180)]);
    v.forEach(([x, y], i) => {
      const [x2, y2] = v[(i + 1) % 3];
      curva(x, y, x2 - x, y2 - y, PASOS);
    });
    svg.innerHTML = `<path d="M${puntos.join('L')}Z"/>`;

    const d = Math.log(4) / Math.log(2 + 2 * cos);
    const valor = grados === 0 ? '= 1' : grados === 90 ? '= 2' :
      '≈ ' + (espanol ? d.toFixed(2).replace('.', ',') : d.toFixed(2));
    salida.innerHTML = `<span>${espanol ? 'dimensión' : 'dimension'} =</span> <span>log 4 / log(2 + 2 cos ${grados}°) ${valor}</span>`;
  }

  control.addEventListener('input', dibujar);
  dibujar();
}
