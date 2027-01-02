import { Suspense } from 'react';
import './globals.css';
import GoogleTracking from '../components/GoogleTracking';
import MetaPixel from '../components/MetaPixel';
import LinkedInInsightTag from '../components/LinkedInInsightTag';
import MetaPixelTracker from '../components/MetaPixelTracker';
import FloatingWhatsApp from '../components/FloatingWhatsApp';
import FloatingChatbot from '../components/FloatingChatbot';

export const metadata = {
  metadataBase: new URL('https://www.reddingtonglobal.com'),
  title: {
    default: 'Reddington Global | BPO, Web Development & Bookkeeping',
    template: '%s | Reddington Global',
  },
  description:
    'Gurugram-based BPO, website development, bookkeeping, payroll and digital marketing services for growing businesses. Request a free 1-on-1 consultation.',
  keywords:
    'BPO services, sales outsourcing, back office operations, customer services, SaaS solutions, bookkeeping, accountancy, IT services, digital marketing, consultancy, India, USA',
  alternates: {
    canonical: './',
  },
  icons: {
    icon: [
      { url: '/favicon.svg?v=15', type: 'image/svg+xml' },
      { url: '/assets/img/favicon-48x48.png?v=15', sizes: '48x48', type: 'image/png' },
      { url: '/assets/img/favicon-32x32.png?v=15', sizes: '32x32', type: 'image/png' },
      { url: '/assets/img/favicon-16x16.png?v=15', sizes: '16x16', type: 'image/png' },
      { url: '/favicon.ico?v=15' },
    ],
    apple: [
      { url: '/apple-icon.png?v=15', sizes: '180x180', type: 'image/png' },
    ],
  },
  openGraph: {
    title: 'Reddington Global Consultancy',
    description: 'Enterprise BPO Services, Strategic Consultancy & Digital Marketing — India & USA',
    url: 'https://www.reddingtonglobal.com',
    siteName: 'Reddington Global',
    locale: 'en_US',
    type: 'website',
    images: [
      {
        url: '/assets/img/trial-logo-opt.png',
        width: 800,
        height: 485,
        alt: 'Reddington Global Consultancy',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Reddington Global Consultancy',
    description: 'Enterprise BPO Services, Strategic Consultancy & Digital Marketing — India & USA',
    images: ['/assets/img/trial-logo-opt.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    other: {
      // Meta Business Settings → Brand safety → Domains
      'facebook-domain-verification': '0294659b69mh31mhg96huuxjdmg175',
    },
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  name: 'Reddington Global',
  alternateName: ['RG Consultancy', 'Reddington Global BPO'],
  url: 'https://www.reddingtonglobal.com',
  logo: 'https://www.reddingtonglobal.com/assets/img/trial-logo-opt.png',
  description:
    'Reddington Global delivers enterprise BPO services (Sales, Back Office, Customer Care), strategic consultancy (SaaS, Bookkeeping & Accountancy, IT Services), and performance Digital Marketing for businesses worldwide.',
  telephone: '+919818224995',
  email: 'sales@reddingtonglobal.com',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Suncity Success Tower, Sector 65',
    addressLocality: 'Gurgaon',
    addressRegion: 'Haryana',
    postalCode: '122101',
    addressCountry: 'IN',
  },
  hasMap: 'https://www.google.com/maps/search/?api=1&query=Suncity+Success+Tower+Sector+65+Gurgaon',
  sameAs: ['https://www.linkedin.com/company/reddingtonglobal/'],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#17145C" />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('rgc-theme')||'light';document.documentElement.setAttribute('data-theme',t);if(t==='dark'){document.documentElement.classList.add('dark-theme');}else{document.documentElement.classList.remove('dark-theme');}}catch(e){}})();`,
          }}
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Manrope:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
        <link rel="icon" type="image/svg+xml" href="/favicon.svg?v=15" />
        <link rel="icon" type="image/png" sizes="48x48" href="/assets/img/favicon-48x48.png?v=15" />
        <link rel="icon" type="image/png" sizes="32x32" href="/assets/img/favicon-32x32.png?v=15" />
        <link rel="icon" type="image/png" sizes="16x16" href="/assets/img/favicon-16x16.png?v=15" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-icon.png?v=15" />
        <link rel="shortcut icon" href="/favicon.ico?v=15" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body>
        <GoogleTracking />
        <MetaPixel />
        <LinkedInInsightTag />
        <Suspense fallback={null}>
          <MetaPixelTracker />
        </Suspense>
        {children}
        <FloatingWhatsApp />
        <FloatingChatbot />
      </body>
    </html>
  );
}
