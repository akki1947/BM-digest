/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  allowedDevOrigins: ['192.168.8.7', '192.168.8.223', 'localhost'],
  experimental: {
    optimizePackageImports: ['lucide-react']
  }
};

export default nextConfig;