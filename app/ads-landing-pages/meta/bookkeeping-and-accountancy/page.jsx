import { notFound } from 'next/navigation';
import { getServiceBySlug } from '../../../../lib/services-data';
import BookkeepingMetaClient from './BookkeepingMetaClient';
import BookkeepingMetaClientV2 from './BookkeepingMetaClientV2';

export const metadata = {
  title: 'Bookkeeping, GST & TDS Compliance — Request a Free Callback',
  description:
    'Clean daily books, punctual GST & TDS filings, and audit-ready monthly reporting handled by chartered specialists. Request a free callback.',
  alternates: {
    canonical: 'https://www.reddingtonglobal.com/services/bookkeeping-accountancy',
  },
  robots: {
    index: false,
    follow: true,
  },
  openGraph: {
    title: 'Bookkeeping & Accountancy — Reddington Global',
    description:
      'Audit-ready bookkeeping, GST & TDS compliance, and monthly financial clarity. Request a free callback from our specialists.',
    type: 'website',
    images: [
      {
        url: '/assets/img/ads/bookkeeping-desk-temp.jpg',
        alt: 'Bookkeeping & Accountancy Services — Reddington Global',
      },
    ],
  },
};

export default function BookkeepingMetaAdsPage() {
  const service = getServiceBySlug('bookkeeping-accountancy');
  if (!service) notFound();

  return (
    <BookkeepingMetaClientV2
      service={{
        slug: service.slug,
        title: service.title,
        categoryName: service.categoryName,
      }}
    />
  );
}
