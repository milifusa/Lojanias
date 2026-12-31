import { createHash } from "node:crypto";
import { createPublicClient } from "@/lib/supabase/public";

export type LiveStatus = {
  version: string;
  catalogVersion: string | null;
};

export function getAppVersion(): string {
  return (
    process.env.VERCEL_DEPLOYMENT_ID ||
    process.env.NEXT_PUBLIC_APP_VERSION ||
    process.env.VERCEL_GIT_COMMIT_SHA ||
    "dev"
  );
}

type ProductRow = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  product_type: string | null;
  product_variants: Array<{
    id: string;
    name: string;
    price_cents: number;
    is_available: boolean;
    sku: string | null;
  }> | null;
  product_media: Array<{
    storage_path: string;
    alt_text: string;
    position: number;
  }> | null;
};

type SectionRow = {
  key: string;
  title: string;
  body: string;
  image_path: string | null;
  button_label: string | null;
  button_href: string | null;
  updated_at?: string | null;
};

type PostRow = {
  slug: string;
  title: string;
  excerpt: string | null;
  body: string | null;
  cover_image_path: string | null;
  published_at: string | null;
  updated_at?: string | null;
};

type SettingRow = {
  key: string;
  value: unknown;
  updated_at?: string | null;
};

function compareText(a: string, b: string) {
  return a < b ? -1 : a > b ? 1 : 0;
}

export async function getCatalogVersion(): Promise<string | null> {
  const supabase = createPublicClient();
  if (!supabase) return "static";

  const [productsResult, sectionsResult, postsResult, settingsResult] = await Promise.all([
    supabase
      .from("products")
      .select(
        "id,name,slug,description,product_type,product_variants(id,name,price_cents,is_available,sku),product_media(storage_path,alt_text,position)",
      )
      .eq("status", "active")
      .order("id"),
    supabase
      .from("site_sections")
      .select("key,title,body,image_path,button_label,button_href,updated_at")
      .order("key"),
    supabase
      .from("blog_posts")
      .select("slug,title,excerpt,body,cover_image_path,published_at,updated_at")
      .eq("is_published", true)
      .order("slug"),
    supabase
      .from("site_settings")
      .select("key,value,updated_at")
      .like("key", "public.%")
      .order("key"),
  ]);

  if (
    productsResult.error ||
    sectionsResult.error ||
    postsResult.error ||
    settingsResult.error
  ) {
    return null;
  }

  const normalizedProducts = ((productsResult.data ?? []) as ProductRow[])
    .map((product) => ({
      id: product.id,
      name: product.name,
      slug: product.slug,
      description: product.description ?? "",
      product_type: product.product_type ?? "",
      variants: [...(product.product_variants ?? [])]
        .map((variant) => ({
          id: variant.id,
          name: variant.name,
          price_cents: variant.price_cents,
          is_available: variant.is_available,
          sku: variant.sku ?? null,
        }))
        .sort((a, b) => compareText(a.id, b.id)),
      media: [...(product.product_media ?? [])]
        .map((item) => ({
          storage_path: item.storage_path,
          alt_text: item.alt_text,
          position: item.position,
        }))
        .sort(
          (a, b) =>
            a.position - b.position || compareText(a.storage_path, b.storage_path),
        ),
    }))
    .sort((a, b) => compareText(a.id, b.id));

  const normalizedSections = ((sectionsResult.data ?? []) as SectionRow[])
    .map((section) => ({
      key: section.key,
      title: section.title,
      body: section.body,
      image_path: section.image_path ?? null,
      button_label: section.button_label ?? null,
      button_href: section.button_href ?? null,
      updated_at: section.updated_at ?? null,
    }))
    .sort((a, b) => compareText(a.key, b.key));

  const normalizedPosts = ((postsResult.data ?? []) as PostRow[])
    .map((post) => ({
      slug: post.slug,
      title: post.title,
      excerpt: post.excerpt ?? "",
      body: post.body ?? "",
      cover_image_path: post.cover_image_path ?? null,
      published_at: post.published_at ?? null,
      updated_at: post.updated_at ?? null,
    }))
    .sort((a, b) => compareText(a.slug, b.slug));

  const normalizedSettings = ((settingsResult.data ?? []) as SettingRow[])
    .map((setting) => ({
      key: setting.key,
      value: setting.value,
      updated_at: setting.updated_at ?? null,
    }))
    .sort((a, b) => compareText(a.key, b.key));

  const payload = JSON.stringify({
    products: normalizedProducts,
    sections: normalizedSections,
    posts: normalizedPosts,
    settings: normalizedSettings,
  });

  return createHash("sha256").update(payload).digest("hex");
}

export async function getLiveStatus(): Promise<LiveStatus> {
  return {
    version: getAppVersion(),
    catalogVersion: await getCatalogVersion(),
  };
}
