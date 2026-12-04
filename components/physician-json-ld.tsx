/**
 * Bloques JSON-LD en el HTML.
 *
 * El visitante no los ve. Los buscadores y los asistentes de IA los leen
 * para reconocer al médico, sus servicios y las preguntas frecuentes.
 */
import { serializeJsonLd, siteJsonLd } from "@/lib/seo";

/** Inserta un bloque JSON-LD ya armado. */
export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}

/** Sitio y ficha del médico. Va una sola vez, en el layout de todas las páginas. */
export function PhysicianJsonLd() {
  return <JsonLd data={siteJsonLd()} />;
}
