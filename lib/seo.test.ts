/**
 * Pruebas de la canónica, la tarjeta al compartir y los JSON-LD.
 *
 * Comprueban que cada ruta conserve su título y apunte a su propia dirección,
 * y que los datos estructurados repitan lo que el sitio ya muestra.
 */
import { describe, expect, it } from "vitest";
import { faq } from "@/content/faq";
import { services } from "@/content/services";
import { site } from "@/content/site";
import {
  faqJsonLd,
  openGraphShared,
  pageMetadata,
  physicianJsonLd,
  serializeJsonLd,
  servicesJsonLd,
  siteJsonLd,
  titled,
} from "./seo";

describe("pageMetadata", () => {
  const metadata = pageMetadata({
    title: "Servicios",
    description: "Intervenciones para estudios jurídicos.",
    path: "/servicios",
  });

  it("deja el título corto para que la plantilla del layout lo complete", () => {
    expect(metadata.title).toBe("Servicios");
    expect(titled("Servicios")).toBe("Servicios | Dr. Alejandro Marino");
  });

  it("declara la dirección oficial de esa ruta", () => {
    expect(metadata.alternates).toEqual({ canonical: "/servicios" });
  });

  it("arma la tarjeta con el título ya compuesto y la foto compartida", () => {
    expect(metadata.openGraph).toMatchObject({
      ...openGraphShared,
      title: { absolute: "Servicios | Dr. Alejandro Marino" },
      description: "Intervenciones para estudios jurídicos.",
      url: "/servicios",
    });
  });
});

describe("physicianJsonLd", () => {
  const data = physicianJsonLd();

  it("identifica al médico con los datos públicos del sitio", () => {
    expect(data).toMatchObject({
      "@type": "Physician",
      "@id": "https://dralejandromarino.com/#medico",
      name: site.fullName,
      alternateName: site.name,
      identifier: site.license,
      telephone: site.phoneTel,
      url: site.url,
      image: "https://dralejandromarino.com/images/hero-dr-marino.jpg",
    });
    expect(data.address).toMatchObject({
      streetAddress: site.address,
      addressLocality: site.city,
      addressRegion: "Buenos Aires",
      postalCode: "B7600FMH",
      addressCountry: "AR",
    });
  });

  it("publica el horario de atención de lunes a viernes", () => {
    expect(data.openingHoursSpecification).toEqual({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: "09:00",
      closes: "13:00",
    });
  });

  it("declara la atención en la ciudad y a distancia en el país", () => {
    expect(data.areaServed).toEqual([
      { "@type": "City", name: site.city },
      { "@type": "Country", name: "Argentina" },
    ]);
  });

  it("escapa un menor que un texto pudiera colar dentro del script", () => {
    expect(serializeJsonLd({ note: "</script>" })).toBe(
      '{"note":"\\u003c/script>"}',
    );
  });
});

describe("siteJsonLd", () => {
  it("agrupa el sitio y la ficha del médico, enlazados por id", () => {
    const data = siteJsonLd();
    expect(data["@context"]).toBe("https://schema.org");
    const [website, physician] = data["@graph"];
    expect(website).toMatchObject({
      "@type": "WebSite",
      name: site.name,
      url: site.url,
      publisher: { "@id": physician["@id"] },
    });
    expect(physician["@type"]).toBe("Physician");
  });
});

describe("servicesJsonLd", () => {
  it("publica un servicio por destinatario, prestado por el médico", () => {
    const graph = servicesJsonLd()["@graph"];
    expect(graph).toHaveLength(services.length);
    for (const [index, service] of services.entries()) {
      expect(graph[index]).toMatchObject({
        "@type": "Service",
        "@id": `${site.url}/servicios#${service.id}`,
        serviceType: [...service.items],
        audience: { audienceType: service.title },
        provider: { "@id": `${site.url}/#medico` },
      });
    }
  });
});

describe("faqJsonLd", () => {
  it("repite cada pregunta con su respuesta", () => {
    const data = faqJsonLd();
    expect(data["@type"]).toBe("FAQPage");
    expect(data.mainEntity).toEqual(
      faq.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: { "@type": "Answer", text: item.answer },
      })),
    );
  });
});
