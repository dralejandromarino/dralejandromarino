/**
 * Pruebas del texto de `/llms.txt`.
 *
 * Comprueban la forma que pide la propuesta de llmstxt.org y que el resumen
 * repita los datos públicos del sitio.
 */
import { describe, expect, it } from "vitest";
import { faq } from "@/content/faq";
import { services } from "@/content/services";
import { site } from "@/content/site";
import { buildLlmsTxt } from "./llms";

describe("buildLlmsTxt", () => {
  const text = buildLlmsTxt();

  it("empieza con el nombre como título y un resumen en cita", () => {
    const [title, blank, summary] = text.split("\n");
    expect(title).toBe(`# ${site.fullName}`);
    expect(blank).toBe("");
    expect(summary).toMatch(/^> .*Mar del Plata/);
  });

  it("incluye cada servicio con todo su alcance", () => {
    for (const service of services) {
      expect(text).toContain(`### ${service.title}`);
      for (const item of service.items) expect(text).toContain(`- ${item}`);
    }
  });

  it("incluye el contacto y enlaces absolutos a las páginas", () => {
    expect(text).toContain(site.phoneDisplay);
    expect(text).toContain(site.email);
    expect(text).toContain(`(${site.url}/servicios)`);
    expect(text).toContain(`(${site.url}/contacto)`);
  });

  it("repite las preguntas frecuentes con sus respuestas", () => {
    for (const item of faq) {
      expect(text).toContain(`### ${item.question}`);
      expect(text).toContain(item.answer);
    }
  });

  it("termina con un solo salto de línea", () => {
    expect(text.endsWith("\n")).toBe(true);
    expect(text.endsWith("\n\n")).toBe(false);
  });
});
