import type { NextConfig } from "next";

// CSP: scripts só do próprio site (nenhum script de fora). O Next precisa de 'unsafe-inline' pros scripts
// que ele mesmo põe na página; em desenvolvimento também de 'unsafe-eval' e do WebSocket do recarregamento.
// Imagens podem vir de qualquer https (fotos das ofertas do Mercado Livre); o navegador só busca dados
// do próprio site e do Storage do Supabase (o recorte do ícone no painel abre a imagem de lá).
// O botão "Conferir o resultado" do /sorteio busca o número público no drand (dois servidores).
// Microsoft Clarity (gravação das visitas): só carrega depois do aceite no aviso de cookies.
const DEV = process.env.NODE_ENV !== "production";
const SUPABASE = "https://gifapbnreepqkscgwhwu.supabase.co";
const CSP = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' https://www.clarity.ms https://*.clarity.ms${DEV ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  `connect-src 'self' ${SUPABASE} https://api.drand.sh https://drand.cloudflare.com https://*.clarity.ms https://c.bing.com${DEV ? " ws: wss:" : ""}`,
  "media-src 'self' blob: https:",
  "worker-src 'self' blob:",
  "frame-src 'none'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "object-src 'none'",
  "form-action 'self'",
].join("; ");

const nextConfig: NextConfig = {
  // o ranking virou sorteio: links antigos (grupos, posts) continuam funcionando
  async redirects() {
    return [{ source: "/ranking", destination: "/sorteio", permanent: false }];
  },
  // fotos do painel (prêmios do sorteio, landings) passam de 1 MB
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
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
          { key: "Content-Security-Policy", value: CSP },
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
