import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    qualities: [75, 95],
    // fotos enviadas pelo painel (Landing Pages) ficam no Storage do Supabase
    remotePatterns: [{ protocol: "https", hostname: "gifapbnreepqkscgwhwu.supabase.co", pathname: "/storage/v1/object/public/**" }],
  },
  // fontes da arte dos posts (lidas do disco nas funções da automação)
  // proteção básica do navegador: ninguém põe o site (nem o painel) dentro de um iframe pra enganar clique,
  // o navegador não "adivinha" tipo de arquivo, e o endereço completo não vaza pra outros sites
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
        ],
      },
    ];
  },
  outputFileTracingIncludes: { "/api/automacao/**": ["./lib/automacao/fontes/*"], "/admin/**": ["./lib/automacao/fontes/*"] },
};

export default nextConfig;
