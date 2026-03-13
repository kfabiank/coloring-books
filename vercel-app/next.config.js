/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  api: {
    responseLimit: '50mb',
    bodyParser: {
      sizeLimit: '50mb',
    },
  },
  env: {
    NEXT_PUBLIC_MAX_PAGES: '30',
  },
}

module.exports = nextConfig
