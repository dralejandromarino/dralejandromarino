/**
 * Texto de `/llms.txt`.
 *
 * Sigue la propuesta de https://llmstxt.org: un resumen en Markdown para que
 * los asistentes de IA entiendan quién es el profesional, qué servicios
 * ofrece, dónde atiende y cómo contactarlo. Se arma con los mismos datos que
 * muestra el sitio, así no se desactualiza.
 */
import { faq } from "@/content/faq";
import { consultaSteps, evaluationModes } from "@/content/modality";
import { services } from "@/content/services";
import { openingHours, profile, site, whatsappHref } from "@/content/site";

/** Dirección absoluta de una ruta del sitio. */
function pageUrl(path: string) {
  return `${site.url}${path}`;
}

/** Arma el documento completo, con un salto de línea final. */
export function buildLlmsTxt() {
  const serviceSections = services.map(
    (service) =>
      `### ${service.title}\n\n${service.kicker}.\n\n${service.items
        .map((item) => `- ${item}`)
        .join("\n")}`,
  );

  const lines = [
    `# ${site.fullName}`,
    "",
    `> ${site.professionalTitle}. ${site.specialty} en ${site.city}, provincia de Buenos Aires, Argentina, con evaluaciones presenciales y a distancia. ${site.license}.`,
    "",
    profile.summary,
    "",
    "## Especialidades",
    "",
    ...profile.areas.map((area) => `- ${area}`),
    "",
    "## Servicios",
    "",
    ...serviceSections.flatMap((section) => [section, ""]),
    "## Cómo se trabaja",
    "",
    ...consultaSteps.map((step) => `${Number(step.number)}. **${step.title}**: ${step.description}`),
    "",
    ...evaluationModes.map((mode) => `- **${mode.title}**: ${mode.description}`),
    "",
    "## Contacto",
    "",
    `- Lugar de atención: ${site.address}, ${site.postalCode} ${site.city}, ${site.region} (Policlínica Privada Gascón)`,
    `- Horario: ${openingHours.label}`,
    `- Teléfono: ${site.phoneDisplay}`,
    `- WhatsApp: ${site.whatsappDisplay} (${whatsappHref()})`,
    `- Correo: ${site.email}`,
    `- Formulario de consulta: ${pageUrl("/contacto")}`,
    "",
    "## Páginas",
    "",
    `- [Inicio](${site.url}): presentación y experiencia profesional`,
    `- [Servicios](${pageUrl("/servicios")}): alcance para estudios jurídicos, compañías de seguros, empresas y particulares`,
    `- [Perfil profesional](${pageUrl("/perfil")}): títulos, especialidades y matrícula`,
    `- [Preguntas frecuentes](${pageUrl("/preguntas")}): pericias de parte, documentación, plazos y atención a distancia`,
    `- [Contacto](${pageUrl("/contacto")}): pasos de la consulta, modalidades y formulario`,
    "",
    "## Preguntas frecuentes",
    "",
    ...faq.flatMap((item) => [`### ${item.question}`, "", item.answer, ""]),
  ];

  return `${lines.join("\n").trimEnd()}\n`;
}
