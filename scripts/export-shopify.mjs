import { mkdir, writeFile } from "node:fs/promises";

const endpoint = "https://lojanias.com/products.json?limit=250";
const response = await fetch(endpoint);

if (!response.ok) {
  throw new Error(`No se pudo exportar Shopify: ${response.status}`);
}

const data = await response.json();
const snapshot = {
  source: endpoint,
  exportedAt: new Date().toISOString(),
  productCount: data.products.length,
  products: data.products,
};

await mkdir("data/shopify", { recursive: true });
await writeFile(
  "data/shopify/products.json",
  `${JSON.stringify(snapshot, null, 2)}\n`,
  "utf8",
);

console.log(`Respaldo creado: ${snapshot.productCount} productos.`);
