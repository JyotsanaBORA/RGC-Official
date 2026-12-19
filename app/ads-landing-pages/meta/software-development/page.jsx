import { notFound } from 'next/navigation';
import { getServiceBySlug } from '../../../../lib/services-data';
import SoftwareDevMetaClient from './SoftwareDevMetaClient';
import SoftwareDevMetaClientV2 from './SoftwareDevMetaClientV2';

export const metadata = {
  title: 'Custom SaaS, AI & Web Engineering — Request a Free Callback',
  description:
    'Enterprise AI agents, custom SaaS applications, full-stack Next.js & React websites, and scalable cloud APIs built in 2-week sprints. Request a free callback.',
  alternates: {
    canonical: 'https://www.reddingtonglobal.com/services/saas-digital-solutions',
  },
  robots: {
    index: false,
    follow: true,
  },
  openGraph: {
    title: 'Software Development, AI & SaaS Solutions — Reddington Global',
    description:
      'Custom SaaS platforms, AI workflow automation, API integrations, and cloud infrastructure with 100% IP ownership.',
    type: 'website',
    images: [
      {
        url: '/assets/img/ads/software-dev-visual-temp.jpg',
        alt: 'Software Development & SaaS Engineering — Reddington Global',
      },
    ],
  },
};

export default function SoftwareDevMetaAdsPage() {
  const service = getServiceBySlug('saas-digital-solutions');
  if (!service) notFound();

  return (
    <SoftwareDevMetaClientV2
      service={{
        slug: service.slug,
        title: service.title,
        categoryName: service.categoryName,
      }}
    />
  );
}
