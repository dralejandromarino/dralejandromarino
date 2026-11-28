/**
 * Ficha del médico en el HTML.
 *
 * El visitante no la ve. Los buscadores leen el bloque para reconocer el
 * nombre, la matrícula, el teléfono y la dirección.
 */
import { physicianJsonLd, serializeJsonLd } from "@/lib/seo";

/** Inserta el JSON-LD una sola vez, en el layout de todas las páginas. */
export function PhysicianJsonLd() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(physicianJsonLd()) }}
    />
  );
}
