/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async rewrites() {
    const api = process.env.ATRIA_API_ORIGIN;
    return api ? [{ source: '/api/backups', destination: api + '/api/backups' }] : [];
  },
};

export default nextConfig;
