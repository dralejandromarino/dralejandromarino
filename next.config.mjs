/**
 * Cabeceras de seguridad que se envían en todas las respuestas.
 *
 * - HSTS obliga al navegador a usar HTTPS durante un año. No incluye los
 *   subdominios, porque algunos, como los del correo, no son de este sitio.
 * - La CSP no restringe scripts ni estilos, porque Next los inserta en línea
 *   en páginas estáticas. Sí impide que otro sitio muestre este en un iframe,
 *   que se carguen plugins y que los formularios envíen datos a otro dominio.
 * - El resto evita que el navegador adivine tipos de archivo, limita la
 *   dirección que se comparte al salir del sitio y bloquea cámara,
 *   micrófono, ubicación y pagos, que el sitio no usa.
 */
const securityHeaders = [
  {
    key: "Strict-Transport-Security",
    value: "max-age=31536000",
  },
  {
    key: "Content-Security-Policy",
    value:
      "frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests",
  },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
];

const nextConfig = {
  // No anuncia con qué está hecho el sitio.
  poweredByHeader: false,
  experimental: {
    agentUpgrade: "security",
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  async redirects() {
    return [
      // Una sola dirección para el sitio: `www` lleva a la misma ruta sin
      // `www`, para que los buscadores no vean dos copias de cada página.
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.dralejandromarino.com" }],
        destination: "https://dralejandromarino.com/:path*",
        permanent: true,
      },
      {
        source: "/modalidad",
        destination: "/contacto",
        permanent: true,
      },
    ];
  },
  images: {
    qualities: [75, 90],
  },
  cacheComponents: true,
  partialPrefetching: true,
  outputFileTracingIncludes: {
    "/contacto": ["./app/icon.png"],
  },
};

export default nextConfig;
