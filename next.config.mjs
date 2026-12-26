/** @type {import('next').NextConfig} */
const nextConfig = {
  // Simplified configuration to fix runtime errors
  experimental: {
    optimizePackageImports: ['lucide-react', 'framer-motion'],
  },

  async redirects() {
    return [
      { source: '/artists/dacapo', destination: '/artists', permanent: true },
      { source: '/b3b', destination: '/artists', permanent: true },
      { source: '/blog/b3b-concept-launches-in-london', destination: '/blog', permanent: true },
      { source: '/blog/da-capo-european-tour-announced', destination: '/blog', permanent: true },
    ]
  },

  // Server external packages
  serverExternalPackages: ['sharp'],

  // Enhanced compression
  compress: true,
  poweredByHeader: false,

  // Configuração para imagens externas - Otimizada para performance
  images: {
    unoptimized: process.env.NODE_ENV === 'development', // Otimizado em produção no Vercel
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**.supabase.co',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'storage.googleapis.com',
        pathname: '/**',
      },
    ],
    formats: ['image/webp', 'image/avif'],
    qualities: [75, 80, 85, 90, 95],
    minimumCacheTTL: 31536000, // 1 ano
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    contentDispositionType: 'inline',
  },

  // Production optimizations
  productionBrowserSourceMaps: false,

  // Turbopack configuration (Next.js 16 default bundler)
  turbopack: {},

  env: {
    NEXT_PUBLIC_BIT_APP_ID_CAIRO: process.env.NEXT_PUBLIC_BIT_APP_ID_CAIRO,
  },
}

export default nextConfig
