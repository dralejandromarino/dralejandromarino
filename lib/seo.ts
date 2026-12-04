/**
 * Dirección oficial, tarjeta al compartir y ficha del médico.
 *
 * Los títulos y las descripciones siguen siendo los de cada página. Acá se
 * completan la canónica, Open Graph y la verificación de los buscadores, y se
 * arman los JSON-LD con datos que el sitio ya muestra: la ficha del médico,
 * sus servicios y las preguntas frecuentes.
 */
import type { Metadata } from "next";
import { faq } from "@/content/faq";
import { services } from "@/content/services";
import { profile, publicPages, site } from "@/content/site";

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

/** Identificadores de los nodos JSON-LD, para enlazarlos entre sí. */
const ids = {
  physician: `${site.url}/#medico`,
  website: `${site.url}/#sitio`,
} as const;

/** Zona de atención: presencial en la ciudad y a distancia en todo el país. */
const areaServed = [
  { "@type": "City", name: site.city },
  { "@type": "Country", name: "Argentina" },
];

/**
 * Códigos de verificación de Google Search Console y Bing Webmaster Tools.
 *
 * Se leen de `GOOGLE_SITE_VERIFICATION` y `BING_SITE_VERIFICATION` al
 * compilar. Sin variables, no se agrega ninguna etiqueta.
 */
export function siteVerification(): Metadata["verification"] {
  const google = process.env.GOOGLE_SITE_VERIFICATION?.trim();
  const bing = process.env.BING_SITE_VERIFICATION?.trim();

  if (!google && !bing) return undefined;

  return {
    ...(google ? { google } : {}),
    ...(bing ? { other: { "msvalidate.01": bing } } : {}),
  };
}

/** Ficha del médico. La comparten el layout y las fichas de servicio. */
export function physicianJsonLd() {
  return {
    "@type": "Physician",
    "@id": ids.physician,
    name: site.fullName,
    alternateName: site.name,
    description: profile.summary,
    jobTitle: site.professionalTitle,
    medicalSpecialty: ["Medicina legal", "Medicina laboral"],
    knowsAbout: profile.areas,
    identifier: site.license,
    url: site.url,
    telephone: site.phoneTel,
    email: site.email,
    image: `${site.url}${shareImage.url}`,
    address: {
      "@type": "PostalAddress",
      streetAddress: site.address,
      addressLocality: site.city,
      addressRegion: "Buenos Aires",
      postalCode: "7600",
      addressCountry: "AR",
    },
    areaServed,
  };
}

/**
 * JSON-LD de todas las páginas: el sitio y la ficha del médico.
 *
 * `WebSite` le da a Google el nombre del sitio. `Physician` identifica al
 * profesional con los datos públicos del consultorio.
 */
export function siteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": ids.website,
        name: site.name,
        url: site.url,
        inLanguage: "es-AR",
        publisher: { "@id": ids.physician },
      },
      physicianJsonLd(),
    ],
  };
}

/** Un servicio por destinatario, con su alcance y el médico como prestador. */
export function servicesJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": services.map((service) => ({
      "@type": "Service",
      "@id": `${site.url}/servicios#${service.id}`,
      name: `Asesoramiento médico-legal para ${service.title.toLowerCase()}`,
      description: `${service.kicker}. ${service.items.join(". ")}.`,
      serviceType: [...service.items],
      audience: { "@type": "Audience", audienceType: service.title },
      provider: { "@id": ids.physician },
      areaServed,
      url: `${site.url}/servicios`,
    })),
  };
}

/** Preguntas frecuentes, con el mismo texto que muestra el acordeón. */
export function faqJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${site.url}/preguntas#faq`,
    mainEntity: faq.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

/** Serializa la ficha y evita que un `<` cierre el script antes de tiempo. */
export function serializeJsonLd(data: object) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
