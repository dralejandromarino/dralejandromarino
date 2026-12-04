/**
 * Publica `/llms.txt`.
 *
 * No depende de la petición, así que Next lo genera al compilar como un
 * archivo estático.
 */
import { buildLlmsTxt } from "@/lib/llms";

/** Devuelve el resumen del sitio en Markdown, como texto plano UTF-8. */
export function GET() {
  return new Response(buildLlmsTxt(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
