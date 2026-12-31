import assert from 'node:assert/strict';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const cwd = fileURLToPath(new URL('..', import.meta.url));
const placementSource = await readFile(new URL('../src/lib/catalog-placement.ts', import.meta.url), 'utf8');
const placementModule = ts.transpileModule(placementSource, {compilerOptions: {module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022}}).outputText;
const {getCatalogSection, getProductTypeFromFormData} = await import('data:text/javascript;base64,' + Buffer.from(placementModule).toString('base64'));
const placementForm = (section, category) => {
  const form = new FormData();
  if (section !== null) form.set('catalog_section', section);
  if (category !== undefined) form.set('product_type', category);
  return form;
};
assert.equal(getProductTypeFromFormData(placementForm('products', 'Accesorios')), 'Accesorios');
assert.equal(getProductTypeFromFormData(placementForm('products', 'Categoría existente')), 'Categoría existente');
assert.equal(getProductTypeFromFormData(placementForm('roastery', 'Accesorios')), 'Servicios de tostaduría');
assert.equal(getProductTypeFromFormData(placementForm(null, 'Café Lojanías')), 'Café Lojanías');
assert.equal(getCatalogSection(' SERVICIOS DE TOSTADURIA '), 'roastery');
assert.throws(() => getProductTypeFromFormData(placementForm('products', 'Servicios de tostaduría')));
assert.throws(() => getProductTypeFromFormData(placementForm('invalid', 'Café Lojanías')));
console.log('PASS: administrator placement is validated and preserves product subcategories');
const fixture = (id, name, slug, type, price, status = 'active') => ({
  id: `${id.repeat(8)}-0000-0000-0000-000000000000`, name, slug,
  description: '<p>Café de prueba para verificación local.</p>',
  product_type: type, status,
  product_variants: [{id: `${id.repeat(8)}-1111-1111-1111-111111111111`, name: '400g', price_cents: price, is_available: true, sku: null}],
  product_media: [{storage_path: `products/${slug}.jpg`, alt_text: name, position: 0}],
});
let records = [
  fixture('1', 'Café Verificación Inicial', 'cafe-verificacion', 'Café Lojanías', 700),
  fixture('2', 'Accesorio Verificación', 'accesorio-verificacion', 'Accesorios', 250),
  fixture('3', 'Café Borrador Oculto', 'cafe-oculto', 'Café Lojanías', 300, 'draft'),
  fixture('4', 'Tostado de Café por libra', 'tostado-verificacion', 'Servicios de tostaduría', 30),
  fixture('5', 'Molido de Café por libra', 'molido-verificacion', 'Servicios de tostaduría', 5),
  fixture('6', 'Empacado de Café por libra', 'empacado-verificacion', 'Servicios de tostaduría', 15),
  fixture('7', 'Trillado de Café por libra', 'trillado-verificacion', 'SERVICIOS DE TOSTADURIA', 8),
];
let failProducts = false;
const backend = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  res.setHeader('content-type', 'application/json');
  if (url.pathname === '/rest/v1/products') {
    if (failProducts) { res.writeHead(503); res.end(JSON.stringify({message: 'Local fixture unavailable'})); return; }
    const status = url.searchParams.get('status');
    const data = records.filter(p => !status || status === `eq.${p.status}`);
    res.end(JSON.stringify(data));
  } else {
    res.end('[]');
  }
});
await new Promise(resolve => backend.listen(0, '127.0.0.1', resolve));
const backendUrl = `http://127.0.0.1:${backend.address().port}`;
const env = {...process.env, NEXT_PUBLIC_SUPABASE_URL: backendUrl,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_local_fixture', NEXT_TELEMETRY_DISABLED: '1'};
const run = (args) => new Promise((resolve, reject) => {
  const p = spawn(process.execPath, args, {cwd, env, stdio: 'inherit'});
  p.on('error', reject);
  p.on('exit', code => code === 0 ? resolve() : reject(new Error(`Command exited ${code}`)));
});
let app;
try {
  await run(['node_modules/next/dist/bin/next', 'build']);
  const portServer = http.createServer();
  await new Promise(resolve => portServer.listen(0, '127.0.0.1', resolve));
  const port = portServer.address().port;
  await new Promise(resolve => portServer.close(resolve));
  const base = `http://127.0.0.1:${port}`;
  app = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', String(port)], {cwd, env, stdio: 'inherit'});
  let ready = false;
  for (let i = 0; i < 150; i++) {
    try { if ((await fetch(base + '/collections/all')).ok) { ready = true; break; } } catch {}
    await new Promise(resolve => setTimeout(resolve, 200));
  }
  assert.ok(ready, 'Production server must start');
  async function liveStatus() {
    const response = await fetch(base + '/api/live-status');
    assert.equal(response.status, 200, '/api/live-status status');
    assert.ok(response.headers.get('cache-control')?.includes('no-store'), '/api/live-status must not be cached');
    const json = await response.json();
    assert.equal(typeof json.version, 'string', '/api/live-status version');
    assert.ok(json.version.length > 0, '/api/live-status non-empty version');
    return json;
  }
  const initialLive = await liveStatus();
  assert.match(initialLive.catalogVersion, /^[a-f0-9]{64}$/, 'catalogVersion is a SHA-256 fingerprint');
  const repeatedLive = await liveStatus();
  assert.deepEqual(repeatedLive, initialLive, 'unchanged catalog keeps the same live fingerprint');
  const draftBefore = initialLive.catalogVersion;
  records[2] = {...records[2], name: 'Café Borrador Editado'};
  assert.equal((await liveStatus()).catalogVersion, draftBefore, 'draft edits must not trigger storefront reloads');
  console.log('PASS: /api/live-status exposes stable uncached version and ignores draft edits');

  const listingRoutes = ['/', '/collections/all', '/collections/cafe-lojanias', '/search'];
  async function page(path) {
    const response = await fetch(base + path);
    const html = (await response.text()).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
    return {response, html};
  }
  const homeRaw = await (await fetch(base + '/')).text();
  assert.ok(homeRaw.includes(initialLive.version), 'SSR layout version must match /api/live-status version');
  for (const route of [...listingRoutes, '/products/cafe-verificacion']) {
    const {response, html} = await page(route);
    assert.equal(response.status, 200, route);
    assert.ok(html.includes('Café Verificación Inicial'), route + ' initial name');
    assert.ok(html.includes('$7.00 USD'), route + ' initial price');
    assert.ok(!html.includes('Café Borrador Oculto'), route + ' excludes drafts');
    assert.ok(response.headers.get('cache-control')?.includes('no-store'), route + ' must not freeze the response');
  }
  console.log('PASS: production listings, search, homepage and product detail use current published data');

  const serviceNames = records.slice(3).map(p => p.name);
  const productCatalog = await page('/collections/all');
  const serviceCatalog = await page('/collections/servicios-de-tostaduria');
  assert.equal(serviceCatalog.response.status, 200, 'Roastery service catalog');
  assert.ok(productCatalog.html.includes('Accesorio Verificación'), 'Products include accessories');
  assert.ok(!serviceCatalog.html.includes('Café Verificación Inicial'), 'Coffee products are separate from services');
  assert.ok(!serviceCatalog.html.includes('Accesorio Verificación'), 'Accessories are separate from services');
  for (const name of serviceNames) {
    assert.ok(serviceCatalog.html.includes(name), 'Service is listed: ' + name);
    assert.ok(!productCatalog.html.includes(name), 'Service is excluded from products: ' + name);
  }
  records[6].status = 'archived';
  assert.ok(!(await page('/collections/servicios-de-tostaduria')).html.includes(serviceNames[3]), 'Archived services stay hidden');
  const afterArchiveLive = await liveStatus();
  assert.equal(afterArchiveLive.version, initialLive.version, 'data edits keep app version stable');
  assert.notEqual(afterArchiveLive.catalogVersion, initialLive.catalogVersion, 'archiving updates catalogVersion');
  console.log('PASS: products and roastery services are separated, including normalized categories and archived services');

  records[0].product_type = getProductTypeFromFormData(placementForm('roastery', records[0].product_type));
  assert.ok(!(await page('/collections/all')).html.includes(records[0].name), 'Moving to roastery removes the product from Products');
  assert.ok(!(await page('/collections/cafe-lojanias')).html.includes(records[0].name), 'Moving to roastery removes the coffee category');
  assert.ok((await page('/collections/servicios-de-tostaduria')).html.includes(records[0].name), 'Moving to roastery adds the service');
  const afterMoveLive = await liveStatus();
  assert.notEqual(afterMoveLive.catalogVersion, afterArchiveLive.catalogVersion, 'placement edits update catalogVersion');
  records[0].product_type = getProductTypeFromFormData(placementForm('products', 'Café Lojanías'));
  assert.ok((await page('/collections/all')).html.includes(records[0].name), 'Moving back to Products restores the product');
  assert.ok(!(await page('/collections/servicios-de-tostaduria')).html.includes(records[0].name), 'Moving back removes the service');
  console.log('PASS: administrator placement moves records between public Products and Roastery views');

  records[0] = {...records[0], name: 'Café Verificación Actualizado', slug: 'cafe-renombrado-verificacion',
    product_variants: [{...records[0].product_variants[0], price_cents: 900}],
    product_media: [{storage_path: 'products/foto-actualizada.jpg', alt_text: 'Foto Actualizada', position: 0}]};
  const afterEditLive = await liveStatus();
  assert.notEqual(afterEditLive.catalogVersion, afterMoveLive.catalogVersion, 'product edits update catalogVersion');
  for (const route of [...listingRoutes, '/products/cafe-renombrado-verificacion']) {
    const {response, html} = await page(route);
    assert.equal(response.status, 200, route);
    assert.ok(html.includes('Café Verificación Actualizado'), route + ' updated name');
    assert.ok(html.includes('$9.00 USD'), route + ' updated price');
    assert.ok(html.includes('foto-actualizada.jpg'), route + ' updated image');
    assert.ok(!html.includes('Café Verificación Inicial'), route + ' removes old name');
  }
  assert.equal((await page('/products/cafe-verificacion')).response.status, 404, 'Old slug is no longer published');
  console.log('PASS: name, price, image and slug edits appear without rebuilding');

  records[0].status = 'archived';
  for (const route of listingRoutes) {
    const {html} = await page(route);
    assert.ok(!html.includes('Café Verificación Actualizado'), route + ' removes archived product');
  }
  assert.equal((await page('/products/cafe-renombrado-verificacion')).response.status, 404, 'Archived product is unavailable');
  records = records.map(p => ({...p, status: 'archived'}));
  for (const route of listingRoutes) {
    const {html} = await page(route);
    assert.ok(!html.includes('Accesorio Verificación'), route + ' empty catalog');
    assert.ok(!html.includes('Café Gourmet de Origen 400g'), route + ' must not resurrect the old JSON catalog');
  }
  console.log('PASS: archived products stay hidden, including an entirely empty catalog');
  failProducts = true;
  const failedLive = await liveStatus();
  assert.equal(failedLive.version, initialLive.version, 'backend error still returns deployment version');
  assert.equal(failedLive.catalogVersion, null, 'backend error returns null catalogVersion instead of triggering reload loops');
  const {html} = await page('/collections/all');
  assert.ok(!html.includes('Café Gourmet de Origen 400g'), 'A backend failure must not publish outdated fallback prices');
  console.log('PASS: backend failures never restore outdated product data or loop live sync');
} finally {
  if (app) {
    app.kill('SIGTERM');
    await new Promise(resolve => {app.once('exit', resolve); setTimeout(resolve, 3000);});
  }
  await new Promise(resolve => backend.close(resolve));
}
