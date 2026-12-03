/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async redirects() {
    return [
      // The BPO Partnerships page became Vendor & Client Vetting; keep old links and search results working
      { source: '/bpo-partnerships', destination: '/vendor-client-vetting', permanent: true },
    ];
  },
};

export default nextConfig;
