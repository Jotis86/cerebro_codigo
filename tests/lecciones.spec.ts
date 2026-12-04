import { test, expect } from '@playwright/test';
import { buscar } from '../src/retos/rag';

const lecciones = ['llm', 'rag', 'machine-learning'];

for (const leccion of lecciones) for (const [nombre, width, height] of [['escritorio', 1440, 860], ['móvil', 390, 844]] as const) {
  test(`${leccion} se lee entera en ${nombre}`, async ({ page }) => {
    const errores: string[] = [];
    page.on('pageerror', (e) => errores.push(e.message));
    await page.setViewportSize({ width, height });
    await page.goto(`/lecciones/${leccion}/`);
    await expect(page.locator('astro-island[ssr]')).toHaveCount(0);

    for (let pagina = 1; ; pagina++) {
      const titulo = await page.locator('.esc-leer h2').innerText();
      // Ningún gráfico se sale de su marco, tampoco al avanzarlo con su botón, y la página no se desplaza de lado.
      const medir = () => page.evaluate(() => {
        const fig = document.querySelector('.fig');
        if (!fig) return 0;
        const m = fig.getBoundingClientRect();
        return [...fig.querySelectorAll('*')].filter((x) => { const r = x.getBoundingClientRect(); return r.width > 0 && (r.right > m.right + 3 || r.left < m.left - 3 || r.bottom > m.bottom + 3 || r.top < m.top - 3); }).length;
      });
      expect(await medir(), `piezas fuera del marco en «${titulo}»`).toBe(0);
      const avanzar = page.locator('.fig .boton');
      for (let i = 0; i < 8 && (await avanzar.count()); i++) { await avanzar.first().click(); expect(await medir(), `piezas fuera al tocar «${titulo}»`).toBe(0); }
      expect(await page.evaluate(() => document.documentElement.scrollWidth), titulo).toBeLessThanOrEqual(width);
      const siguiente = page.locator('.esc-nav button.boton');
      if (!(await siguiente.count())) { expect(pagina).toBeGreaterThan(15); break; }
      await siguiente.click();
      await expect(page.locator('.esc-leer h2')).not.toHaveText(titulo);
    }
    expect(errores).toEqual([]);
  });
}

test('la animación se puede repetir en cada página', async ({ page }) => {
  await page.goto('/lecciones/llm/');
  for (let i = 0; i < 12; i++) {
    const titulo = await page.locator('.esc-leer h2').innerText();
    await page.getByRole('button', { name: 'Repetir animación' }).click();
    await expect(page.locator('.esc-leer h2')).toHaveText(titulo);
    await page.locator('.esc-nav button.boton').click();
  }
});

test('el reto de código corrige bien', async ({ page }) => {
  await page.goto('/lecciones/rag/');
  await page.getByRole('button', { name: /^Capítulo 5/ }).click();
  await page.getByRole('button', { name: 'Código', exact: true }).click();
  const panel = page.locator('section.panel');
  await panel.getByRole('button', { name: 'Comprobar' }).click();
  await expect(panel.locator('.aviso')).toContainText('se espera', { timeout: 60_000 });
  await panel.locator('.cm-content').click();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.insertText(buscar.codigo.replace('list(trozos)', 'sorted(trozos, key=lambda n: parecido(pregunta, trozos[n]), reverse=True)'));
  await panel.getByRole('button', { name: 'Comprobar' }).click();
  await expect(panel.locator('.aviso.ok')).toBeVisible();
});

test('la portada lleva a las tres lecciones', async ({ page, request }) => {
  await page.goto('/');
  const enlaces = await page.locator('#lecciones a').evaluateAll((a) => a.map((x) => x.getAttribute('href')!));
  expect(enlaces).toHaveLength(3);
  for (const e of enlaces) expect((await request.get(e)).ok(), e).toBe(true);
});

test('en móvil, el menú hamburguesa lleva a otra lección', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/lecciones/llm/');
  const menu = page.getByRole('navigation', { name: 'Principal' }), boton = page.getByRole('button', { name: 'Menú' });
  await expect(menu).toBeHidden();
  await boton.click();
  await expect(menu).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await boton.click();
  await menu.getByRole('link', { name: 'RAG' }).click();
  await expect(page).toHaveURL(/lecciones\/rag/);
});
