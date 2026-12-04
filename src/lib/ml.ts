export type Punto = [number, number];
// Los mismos ocho alumnos, con la misma nota, según lo que estudian y según lo que duermen.
export const notas: Punto[] = [[1, 2.6], [2, 4.4], [3.2, 3.5], [4.3, 5.9], [5.4, 5.1], [6.6, 7.6], [7.8, 6.9], [9, 8.8]];
export const sueno: Punto[] = [[3.4, 2.6], [4, 4.4], [10.6, 3.5], [5.3, 5.9], [4.6, 5.1], [8.9, 7.6], [6.6, 6.9], [8.3, 8.8]];
export const nuevos: Punto[] = [[3.9, 3.6], [4.8, 6.3], [5.7, 7.5], [6.5, 8.8], [7.3, 7.6], [8.2, 7.5], [9, 7.9], [9.9, 6]];

const media = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
export const ecm = (p: Punto[], f: (x: number) => number) => media(p.map(([x, y]) => (f(x) - y) ** 2));

export function recta(p: Punto[]) {
  const mx = media(p.map((q) => q[0])), my = media(p.map((q) => q[1]));
  const sxx = p.reduce((s, [x]) => s + (x - mx) ** 2, 0);
  const a = p.reduce((s, [x, y]) => s + (x - mx) * (y - my), 0) / sxx;
  return { a, b: my - a * mx, mx, my };
}

// Ajuste polinómico por mínimos cuadrados sobre base de Chebyshev (estable con grados altos).
export function polinomio(p: Punto[], grado: number, centro = 7, radio = 4) {
  const base = (x: number) => {
    const u = (x - centro) / radio, t = [1, u];
    for (let i = 2; i <= grado; i++) t.push(2 * u * t[i - 1] - t[i - 2]);
    return t.slice(0, grado + 1);
  };
  const n = grado + 1;
  const M = Array.from({ length: n }, () => new Array(n + 1).fill(0));
  for (const [x, y] of p) {
    const t = base(x);
    for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) M[i][j] += t[i] * t[j]; M[i][n] += t[i] * y; }
  }
  for (let i = 0; i < n; i++) {
    let m = i;
    for (let k = i + 1; k < n; k++) if (Math.abs(M[k][i]) > Math.abs(M[m][i])) m = k;
    [M[i], M[m]] = [M[m], M[i]];
    for (let k = 0; k < n; k++) if (k !== i) { const f = M[k][i] / M[i][i]; for (let j = i; j <= n; j++) M[k][j] -= f * M[i][j]; }
  }
  const c = M.map((f, i) => f[n] / f[i]);
  return (x: number) => base(x).reduce((s, t, i) => s + t * c[i], 0);
}
