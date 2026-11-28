/**
 * Dirección oficial, tarjeta al compartir y ficha del médico.
 *
 * Los títulos y las descripciones siguen siendo los de cada página. Acá se
 * completan la canónica y Open Graph, y se arma el JSON-LD con datos que el
 * sitio ya muestra: nombre, matrícula, teléfono, dirección y ciudad.
 */
import type { Metadata } from "next";
import { publicPages, site } from "@/content/site";

/** Rutas internas. La portada declara su canónica en el layout. */
type PagePath = Exclude<(typeof publicPages)[number]["path"], "/">;

/**
 * Retrato que ya usa la portada.
 * El ancho y el alto son los del archivo `public/images/hero-dr-marino.jpg`.
 */
const shareImage = {
  url: "/images/hero-dr-marino.jpg",
  width: 1122,
  height: 1402,
  alt: "Dr. Alejandro Marino en su escritorio",
} as const;

/** Datos de la tarjeta que no cambian de una página a otra. */
export const openGraphShared = {
  siteName: site.name,
  locale: "es_AR",
  type: "website" as const,
  images: [shareImage],
};

/** Título de pestaña de una ruta interna: el propio más el nombre del doctor. */
export function titled(title: string) {
  return `${title} | ${site.name}`;
}

/**
 * Metadatos de una ruta interna.
 *
 * El título visible de la pestaña lo sigue armando la plantilla del layout.
 * Open Graph repite ese mismo texto ya compuesto, porque la tarjeta no hereda
 * la plantilla cuando la página reemplaza el bloque entero.
 */
export function pageMetadata(page: {
  title: string;
  description: string;
  path: PagePath;
}): Metadata {
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: page.path },
    openGraph: {
      ...openGraphShared,
      title: { absolute: titled(page.title) },
      description: page.description,
      url: page.path,
    },
  };
}

/** Ficha que los buscadores leen sin mostrarla en la página. */
export function physicianJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Physician",
    "@id": `${site.url}/#medico`,
    name: site.fullName,
    alternateName: site.name,
    description: site.specialty,
    medicalSpecialty: ["Medicina legal", "Medicina laboral"],
    identifier: site.license,
    url: site.url,
    telephone: site.phoneTel,
    image: `${site.url}${shareImage.url}`,
    address: {
      "@type": "PostalAddress",
      streetAddress: site.address,
      addressLocality: site.city,
      addressCountry: "AR",
    },
    areaServed: {
      "@type": "City",
      name: site.city,
    },
  };
}

/** Serializa la ficha y evita que un `<` cierre el script antes de tiempo. */
export function serializeJsonLd(data: object) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
