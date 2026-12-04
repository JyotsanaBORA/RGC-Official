/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async redirects() {
    return [
      // The BPO Partnerships page became Vendor & Client Vetting; keep old links and search results working
      { source: '/bpo-partnerships', destination: '/vendor-client-vetting', permanent: true },
      // Legacy BPO service URLs redirect cleanly to Vendor Vetting for BPO
      { source: '/services/bpo-customer-service', destination: '/services/bpo-floor-workforce-verification', permanent: true },
      { source: '/services/bpo-backoffice', destination: '/services/bpo-sla-compliance-audits', permanent: true },
      { source: '/services/bpo-sales', destination: '/services/bpo-client-vetting', permanent: true },
      { source: '/services/sales', destination: '/services/bpo-client-vetting', permanent: true },
      { source: '/services/performance-management-consultancy', destination: '/services/bpo-contract-risk-safeguards', permanent: true },
      { source: '/services/recruitment-hiring', destination: '/services/bpo-vendor-due-diligence', permanent: true },
    ];
  },
};

export default nextConfig;
