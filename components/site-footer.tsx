/**
 * Pie de todas las páginas.
 *
 * Repite el nombre, los enlaces, la matrícula y el lugar de atención. Nombra
 * la policlínica como sede y no enlaza a su sitio institucional. Dirección,
 * horario y teléfonos coinciden con la ficha de Google Maps: los buscadores
 * comparan esos datos entre fuentes.
 */
import Link from "next/link";
import { footerNav, openingHours, site, whatsappHref } from "@/content/site";

/** Cierre de la página: marca, navegación, matrícula y aviso de autoría. */
export function SiteFooter() {
  return (
    <footer data-testid="site-footer" className="bg-petroleum text-paper">
      <div className="mx-auto max-w-6xl px-5 pt-10 pb-5 md:pb-24">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="font-serif text-xl">{site.name}</p>
            <p className="text-[0.7rem] tracking-[0.14em] text-copper uppercase">
              {site.specialty}
            </p>
          </div>
          <nav aria-label="Pie">
            <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
              {footerNav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} data-testid={footerTestId(item.href)}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        {/* Matrícula y sede, separadas del bloque de marca. */}
        <div className="mt-8 flex flex-col gap-4 border-t border-paper/20 pt-6 text-sm md:flex-row md:justify-between">
          <p>
            {site.fullName} · {site.license}
          </p>
          <address
            data-testid="footer-address"
            className="flex flex-col gap-1 not-italic md:text-right"
          >
            <span>Policlínica Privada Gascón</span>
            <span>
              {site.address}, {site.postalCode} {site.city}, {site.region}
            </span>
            <span>{openingHours.label}</span>
            <span>
              Tel.{" "}
              <a
                href={`tel:${site.phoneTel}`}
                className="underline decoration-paper/40 underline-offset-2 transition-colors hover:text-copper"
              >
                {site.phoneDisplay}
              </a>{" "}
              · WhatsApp{" "}
              <a
                href={whatsappHref()}
                className="underline decoration-paper/40 underline-offset-2 transition-colors hover:text-copper"
                rel="noopener noreferrer"
                target="_blank"
              >
                {site.whatsappDisplay}
              </a>
            </span>
          </address>
        </div>
        {/* En el celular el crédito baja hasta el borde inferior. Desde md queda a la derecha. */}
        <div className="mt-4 flex flex-col text-sm md:flex-row md:items-baseline md:justify-between">
          <p>
            © {site.name} · {site.city}
          </p>
          <p className="mt-14 text-xs text-paper/80 md:mt-0">
            Powered by{" "}
            <a
              href="https://arcgabrielacosta.com"
              className="underline decoration-paper/40 underline-offset-2 transition-colors hover:text-copper"
              rel="noopener noreferrer"
              target="_blank"
            >
              ArcGabriel
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}

/** Identificador estable del enlace de pie para los tests de punta a punta. */
function footerTestId(href: string) {
  if (href === "/#experiencia") return "footer-experiencia";
  return `footer-${href.slice(1)}`;
}
