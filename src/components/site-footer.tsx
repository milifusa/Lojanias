import Image from "next/image";
import Link from "next/link";

export function SiteFooter() {
  return (
    <>
      <footer><div className="benefits page-width"><h2>¿Por qué elegir Lojanías?</h2><div><span>✔ Tostado en origen</span><span>✔ 100% Arábica de altura</span><span>✔ Seleccionado a mano</span><span>✔ Proceso artesanal familiar</span><span>✔ Envíos rápidos a todo el país</span></div></div><div className="footer-main page-width"><div><Image src="/images/logo-lojanias.png" alt="Lojanías" width={110} height={110} /><p>El café que se comparte, sabe mejor.</p></div><form><label htmlFor="footer-email">Correo electrónico</label><div><input id="footer-email" type="email" placeholder="Dirección de correo electrónico" /><button type="submit">Registrarse</button></div></form></div><div className="footer-bottom page-width"><span>© 2026 Lojanías</span><Link href="/policies">Términos y políticas</Link><span><a href="https://www.facebook.com/share/1DCAyaMFq7">Facebook</a> · <a href="https://www.instagram.com/lojanias">Instagram</a></span></div></footer>
      <a className="whatsapp" href="https://wa.me/593981949036" aria-label="Hablar con Lojanías por WhatsApp">•••</a>
    </>
  );
}
