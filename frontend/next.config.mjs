/** @type {import('next').NextConfig} */
const isStaticExport =
  process.env.CF_PAGES === '1' ||
  process.env.WORKERS_CI === '1' ||
  process.env.STATIC_EXPORT === '1'

const nextConfig = {
  agentRules: false,
  transpilePackages: ['three'],
  typescript: {
    ignoreBuildErrors: true,
  },
  images: isStaticExport
    ? { unoptimized: true }
    : { formats: ['image/avif', 'image/webp'] },
  ...(isStaticExport ? { output: 'export' } : {}),
}

export default nextConfig
