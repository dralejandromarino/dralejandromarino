/**
 * Pruebas del envío por SMTP.
 *
 * El transporte de Nodemailer y la lectura del isotipo se reemplazan por
 * dobles. Las variables de entorno se restauran al terminar para no dejar
 * el proceso con la configuración de prueba.
 */
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { site } from "@/content/site";
import { sendConsultationEmail } from "./send";

const sendMail = vi.hoisted(() => vi.fn());
const createTransport = vi.hoisted(() => vi.fn());
const readFileSync = vi.hoisted(() => vi.fn());

vi.mock("nodemailer", () => ({
  default: { createTransport },
}));

vi.mock("node:fs", () => ({
  readFileSync,
}));

/** Las tres variables que el envío exige. Si falta una, no se abre el SMTP. */
const requiredEnv = ["SMTP_USER", "SMTP_PASS", "CONTACT_TO_EMAIL"] as const;

/** Todas las variables que el envío lee, obligatorias u opcionales. */
const envNames = [...requiredEnv, "SMTP_HOST", "SMTP_PORT"] as const;

/** Valores que tenía el proceso antes de estas pruebas. */
const originalEnv = Object.fromEntries(
  envNames.map((name) => [name, process.env[name]]),
);

/** Consulta con espacios y un carácter oculto en el nombre, para ver el asunto limpio. */
const consultation = {
  name: "  Ana​\nLópez  ",
  email: "ana@estudio.com",
  summary: "Evaluación presencial.",
  consultationType: "empresa" as const,
};

/**
 * Deja las variables obligatorias listas, borra las opcionales y aplica los
 * cambios del caso. Un valor `undefined` borra la variable.
 */
function setEnv(
  overrides: Partial<Record<(typeof envNames)[number], string | undefined>> = {},
) {
  process.env.SMTP_USER = " formulario@dralejandromarino.com ";
  process.env.SMTP_PASS = "clave-de-prueba";
  process.env.CONTACT_TO_EMAIL = "  buzon@example.com  ";
  delete process.env.SMTP_HOST;
  delete process.env.SMTP_PORT;

  for (const [name, value] of Object.entries(overrides)) {
    if (value === undefined) delete process.env[name];
    else process.env[name] = value;
  }
}

describe("sendConsultationEmail", () => {
  beforeEach(() => {
    sendMail.mockReset();
    createTransport.mockReset();
    readFileSync.mockReset();
    sendMail.mockResolvedValue({ messageId: "<1@dralejandromarino.com>" });
    createTransport.mockReturnValue({ sendMail });
    readFileSync.mockReturnValue(Buffer.from("png"));
  });

  afterAll(() => {
    for (const name of envNames) {
      const value = originalEnv[name];
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
  });

  it("usa el SMTP de Hostinger con SSL cuando no se indica servidor ni puerto", async () => {
    setEnv();

    await sendConsultationEmail(consultation);

    expect(createTransport).toHaveBeenCalledWith({
      host: "smtp.hostinger.com",
      name: "dralejandromarino.com",
      port: 465,
      secure: true,
      auth: {
        user: "formulario@dralejandromarino.com",
        pass: "clave-de-prueba",
      },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 10_000,
    });
  });

  it("respeta el servidor y el puerto configurados, con STARTTLS fuera del 465", async () => {
    setEnv({ SMTP_HOST: " smtp.example.com ", SMTP_PORT: "587" });

    await sendConsultationEmail(consultation);

    expect(createTransport).toHaveBeenCalledWith(
      expect.objectContaining({
        host: "smtp.example.com",
        port: 587,
        secure: false,
      }),
    );
  });

  it("vuelve al puerto 465 si el configurado no es un número válido", async () => {
    setEnv({ SMTP_PORT: "abc" });

    await sendConsultationEmail(consultation);

    expect(createTransport).toHaveBeenCalledWith(
      expect.objectContaining({ port: 465, secure: true }),
    );
  });

  it("envía desde la casilla autenticada, con respuesta al consultante, asunto normalizado e isotipo", async () => {
    setEnv();

    await sendConsultationEmail(consultation);

    expect(readFileSync).toHaveBeenCalledWith(
      expect.stringMatching(/app[\\/]icon\.png$/),
    );
    expect(sendMail).toHaveBeenCalledWith({
      from: { name: site.name, address: "formulario@dralejandromarino.com" },
      to: "buzon@example.com",
      replyTo: "ana@estudio.com",
      subject: `Consulta de Ana López — ${site.origin}`,
      html: expect.stringContaining("cid:mark-am"),
      text: expect.stringContaining("Evaluación presencial."),
      attachments: [
        {
          filename: "mark-am.png",
          content: Buffer.from("png"),
          contentType: "image/png",
          cid: "mark-am",
        },
      ],
    });
  });

  it("arma el correo sin adjunto cuando el isotipo no se puede leer", async () => {
    setEnv();
    readFileSync.mockImplementation(() => {
      throw new Error("ENOENT");
    });

    await sendConsultationEmail(consultation);

    const payload = sendMail.mock.calls[0][0];
    expect(payload.attachments).toBeUndefined();
    expect(payload.html).not.toContain("cid:mark-am");
    expect(payload.text).toContain("Tipo de consulta: Empresa");
  });

  it.each(requiredEnv)(
    "falla si falta %s y no abre el SMTP",
    async (name) => {
      setEnv({ [name]: undefined });

      await expect(sendConsultationEmail(consultation)).rejects.toThrow(
        "Falta la configuración de correo.",
      );
      expect(createTransport).not.toHaveBeenCalled();
      expect(sendMail).not.toHaveBeenCalled();
      expect(readFileSync).not.toHaveBeenCalled();
    },
  );

  it.each(["SMTP_USER", "CONTACT_TO_EMAIL"] as const)(
    "trata %s en blanco como configuración ausente",
    async (name) => {
      setEnv({ [name]: "   " });

      await expect(sendConsultationEmail(consultation)).rejects.toThrow(
        "Falta la configuración de correo.",
      );
      expect(sendMail).not.toHaveBeenCalled();
    },
  );

  it("propaga el error del servidor SMTP", async () => {
    setEnv();
    sendMail.mockRejectedValue(new Error("535 Authentication failed"));

    await expect(sendConsultationEmail(consultation)).rejects.toThrow(
      "535 Authentication failed",
    );
  });
});
