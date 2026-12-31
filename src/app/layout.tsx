import type { Metadata } from "next";
import { Barlow_Condensed, Inter } from "next/font/google";
import { LiveSync } from "@/components/live-sync";
import { getAppVersion } from "@/lib/live-sync";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const barlowCondensed = Barlow_Condensed({
  variable: "--font-barlow",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://lojanias.com"),
  title: {
    default: "Lojanías | Café de altura de Loja",
    template: "%s | Lojanías",
  },
  description:
    "Café 100% arábica de altura, seleccionado y tostado en Loja, Ecuador. Conoce nuestros cafés, accesorios y servicios de tostaduría.",
  openGraph: {
    title: "Lojanías | Café de altura de Loja",
    description: "El sabor de Loja, desde el origen hasta tu taza.",
    locale: "es_EC",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-EC" className={`${inter.variable} ${barlowCondensed.variable}`}>
      <body className="min-h-full flex flex-col">
        {children}
        <LiveSync initialVersion={getAppVersion()} />
      </body>
    </html>
  );
}
