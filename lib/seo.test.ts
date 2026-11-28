/**
 * Pruebas de la canónica, la tarjeta al compartir y la ficha del médico.
 *
 * Comprueban que cada ruta conserve su título y apunte a su propia dirección,
 * y que la ficha repita los datos públicos del consultorio.
 */
import { describe, expect, it } from "vitest";
import { site } from "@/content/site";
import {
  openGraphShared,
  pageMetadata,
  physicianJsonLd,
  serializeJsonLd,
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
      "@context": "https://schema.org",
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
      addressCountry: "AR",
    });
  });

  it("escapa un menor que un texto pudiera colar dentro del script", () => {
    expect(serializeJsonLd({ note: "</script>" })).toBe(
      '{"note":"\\u003c/script>"}',
    );
  });
});
