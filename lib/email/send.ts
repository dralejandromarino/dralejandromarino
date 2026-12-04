/**
 * Envío del correo de consulta por el SMTP de la casilla del dominio.
 *
 * Exige el usuario, la contraseña y el destinatario, y adjunta el isotipo si
 * el archivo está en el proyecto. Un fallo se lanza para que la acción de
 * contacto lo convierta en un mensaje genérico, sin el detalle del servicio.
 */
import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import nodemailer from "nodemailer";
import { site, type ConsultationType } from "@/content/site";
import {
  buildConsultationHtml,
  buildConsultationText,
} from "./consultation-email";
import { toPlainText } from "./plain-text";

/** Consulta lista para enviar. El tipo sigue siendo opcional. */
export type ConsultationEmail = {
  name: string;
  email: string;
  summary: string;
  consultationType?: ConsultationType;
};

/** Servidor SMTP del correo de Hostinger. Se puede reemplazar con `SMTP_HOST`. */
const defaultHost = "smtp.hostinger.com";

/** Puerto con SSL desde el inicio. 587 usa STARTTLS. */
const defaultPort = 465;

/** Tope de espera de cada etapa, para que la acción no quede colgada. */
const timeoutMs = 10_000;

/** Isotipo del sitio. Se adjunta al correo y se referencia como `cid:mark-am`. */
const markPath = join(process.cwd(), "app/icon.png");

/** Lee el isotipo. Si el archivo no está, el correo sale igual, sin imagen. */
function markImage() {
  try {
    return readFileSync(markPath);
  } catch {
    return null;
  }
}

/** Lee el puerto. Un valor vacío o inválido vuelve al puerto por defecto. */
function smtpPort() {
  const port = Number(process.env.SMTP_PORT?.trim());
  return Number.isInteger(port) && port > 0 ? port : defaultPort;
}

/**
 * Manda la consulta a la casilla configurada.
 *
 * El remitente es la misma casilla que se autentica en el SMTP: el servidor
 * no acepta enviar en nombre de otra dirección. `replyTo` es el correo de
 * quien consultó, así que responder el mensaje le escribe a esa persona.
 * El destinatario real no se publica en el sitio.
 */
export async function sendConsultationEmail(input: ConsultationEmail) {
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS;
  const to = process.env.CONTACT_TO_EMAIL?.trim();

  if (!user || !pass || !to) {
    throw new Error("Falta la configuración de correo.");
  }

  const port = smtpPort();
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST?.trim() || defaultHost,
    // Nombre con el que se presenta ante el servidor (EHLO). Sin él, Nodemailer
    // usa el del equipo, y si no es un dominio completo manda `[127.0.0.1]`:
    // los filtros lo puntúan como spam.
    name: site.origin,
    port,
    secure: port === 465,
    auth: { user, pass },
    connectionTimeout: timeoutMs,
    greetingTimeout: timeoutMs,
    socketTimeout: timeoutMs,
  });

  const mark = markImage();
  const subjectName = toPlainText(input.name).replaceAll(/\s+/g, " ").trim();

  await transporter.sendMail({
    from: { name: site.name, address: user },
    to,
    replyTo: input.email,
    subject: `Consulta de ${subjectName} — ${site.origin}`,
    html: buildConsultationHtml(input, mark ? "cid:mark-am" : undefined),
    text: buildConsultationText(input),
    attachments: mark
      ? [
          {
            filename: "mark-am.png",
            content: mark,
            contentType: "image/png",
            cid: "mark-am",
          },
        ]
      : undefined,
  });
}
