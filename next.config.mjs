/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    // Warning instead of failing on unused variable warnings during production builds
    ignoreDuringBuilds: true,
  },
  typescript: {
    // Type checking is maintained
    ignoreBuildErrors: false,
  },
};

export default nextConfig;
