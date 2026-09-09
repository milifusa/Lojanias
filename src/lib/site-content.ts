import { createPublicClient } from "@/lib/supabase/public";

export type SiteSection = {
  key: string;
  title: string;
  body: string;
  image: string;
  buttonLabel?: string;
  buttonHref?: string;
};

const fallbacks: Record<string, SiteSection> = {
  "home.hero": { key: "home.hero", title: "Café de Loja, tostado en origen", body: "Café arábica de altura, seleccionado a mano y tostado en origen.", image: "/images/hero-cafeteria-desktop.jpg", buttonLabel: "Comprar café", buttonHref: "/collections/cafe-lojanias" },
  "home.story": { key: "home.story", title: "Café de Loja con una historia que se saborea", body: "En Quilanga, Miguel Castillo aprendió que cada buen café empieza mucho antes de la taza: en la selección de las cerezas, el cuidado del proceso y la experiencia transmitida por su familia.\n\nEsa tradición vive hoy en Lojanías. Trabajamos café 100% arábica de altura, seleccionado a mano y tostado en origen para conservar su aroma, su carácter y la identidad de Loja.\n\nCada compra apoya una historia familiar y lleva a tu mesa un café hecho con conocimiento, paciencia y respeto por su origen.", image: "/images/miguel-castillo-lojanias.jpg", buttonLabel: "Conoce nuestra historia", buttonHref: "/blogs/noticias/la-historia-de-miguel-castillo-y-la-tradicion-cafetera-de-quilanga" },
};

export async function getSiteSection(key: string) {
  const fallback = fallbacks[key];
  const supabase = createPublicClient();
  if (!supabase) return fallback;
  const { data, error } = await supabase.from("site_sections").select("key,title,body,image_path,button_label,button_href").eq("key", key).single();
  if (error || !data) return fallback;
  return {
    key: data.key,
    title: data.title,
    body: data.body,
    image: data.image_path ? supabase.storage.from("catalog-media").getPublicUrl(data.image_path).data.publicUrl : fallback?.image ?? "/images/logo-lojanias.png",
    buttonLabel: data.button_label ?? undefined,
    buttonHref: data.button_href ?? undefined,
  };
}

