import { mkdir, readFile, writeFile } from "node:fs/promises";
import { extname } from "node:path";

const snapshot = JSON.parse(await readFile("data/shopify/products.json", "utf8"));
await mkdir("public/images/products", { recursive: true });

const catalog = [];

for (const product of snapshot.products) {
  const source = product.images?.[0]?.src;
  let image = "/images/logo-lojanias.png";

  if (source) {
    const extension = extname(new URL(source).pathname) || ".jpg";
    const filename = `${product.handle}${extension}`;
    const response = await fetch(source);
    if (!response.ok) throw new Error(`No se pudo descargar ${product.handle}`);
    await writeFile(
      `public/images/products/${filename}`,
      Buffer.from(await response.arrayBuffer()),
    );
    image = `/images/products/${filename}`;
  }

  const inferredProductType = /caf[eé]/i.test(product.title)
    ? "Café Lojanías"
    : "Otros";

  catalog.push({
    id: product.id,
    title: product.title,
    handle: product.handle,
    descriptionHtml: product.body_html,
    productType: product.product_type || inferredProductType,
    tags: product.tags,
    image,
    imageAlt: product.title,
    variants: product.variants.map((variant) => ({
      id: variant.id,
      title: variant.title,
      price: variant.price,
      available: variant.available,
      sku: variant.sku,
    })),
  });
}

catalog.sort((a, b) => a.title.localeCompare(b.title, "es"));
await writeFile("data/catalog.json", `${JSON.stringify(catalog, null, 2)}\n`);
console.log(`Catálogo preparado: ${catalog.length} productos.`);
