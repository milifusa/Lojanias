import Image from "next/image";

export function InnerHero({ title }: { title: string }) {
  return (
    <section className="inner-hero">
      <Image src="/images/hero-cafeteria-desktop.jpg" alt="Café Lojanías" fill priority sizes="100vw" />
      <div className="inner-hero-overlay" />
      <div className="page-width"><h1>{title}</h1></div>
    </section>
  );
}
