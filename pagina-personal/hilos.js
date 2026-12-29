// Dibujo de la portada: dos aros de radio 1, en z = -1 y z = 1, unidos por hilos rectos.
// Al girar un ángulo t el aro de arriba, los hilos recorren la superficie
// x² + y² = cos²(t/2) + sen²(t/2) z²  (cilindro si t = 0, cono si t = 180 grados).
{
  const svg = document.getElementById('hilos');
  const giro = document.getElementById('giro');
  const ecuacion = document.getElementById('ecuacion');
  const HILOS = 56, CX = 260, CY = 250, RADIO = 205, ALTO = 185, INCLINACION = 0.24;

  const punto = (angulo, z) => ({
    x: CX + RADIO * Math.cos(angulo),
    y: CY - ALTO * z + RADIO * INCLINACION * Math.sin(angulo),
    frente: Math.sin(angulo),
  });
  const coma = document.documentElement.lang.startsWith('es');
  const numero = n => coma ? n.toFixed(2).replace('.', ',') : n.toFixed(2);

  function dibujar() {
    const t = giro.value * Math.PI / 180;
    let atras = '', adelante = '';
    for (let i = 0; i < HILOS; i++) {
      const a = 2 * Math.PI * i / HILOS;
      const p = punto(a - t / 2, -1), q = punto(a + t / 2, 1);
      const alFrente = p.frente + q.frente > 0;
      const hilo = `<line x1="${p.x}" y1="${p.y}" x2="${q.x}" y2="${q.y}"${alFrente ? '' : ' class="atras"'}/>`;
      if (alFrente) adelante += hilo; else atras += hilo;
    }
    const aro = z => `<ellipse cx="${CX}" cy="${CY - ALTO * z}" rx="${RADIO}" ry="${RADIO * INCLINACION}"/>`;
    svg.innerHTML = atras + aro(-1) + aro(1) + adelante;

    const c = Math.cos(t / 2) ** 2;
    ecuacion.textContent =
      giro.value === '0' ? 'x² + y² = 1' :
      giro.value === '180' ? 'x² + y² = z²' :
      `x² + y² = ${numero(c)} + ${numero(1 - c)} z²`;
  }

  giro.addEventListener('input', dibujar);
  dibujar();
}
