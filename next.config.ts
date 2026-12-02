import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    qualities: [75, 95],
    // fotos enviadas pelo painel (Landing Pages) ficam no Storage do Supabase
    remotePatterns: [{ protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" }],
  },
  // fontes da arte dos posts (lidas do disco nas funções da automação)
  outputFileTracingIncludes: { "/api/automacao/**": ["./lib/automacao/fontes/*"], "/admin/**": ["./lib/automacao/fontes/*"] },
};

export default nextConfig;
