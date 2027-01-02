import Script from 'next/script';
import { ANALYTICS_CONFIG } from '../lib/analytics/config';

/**
 * LinkedIn Insight Tag Component
 * Loads insight.min.js and initializes PageView tracking.
 */
export default function LinkedInInsightTag() {
  const { linkedinPartnerId } = ANALYTICS_CONFIG;
  if (!linkedinPartnerId) return null;

  return (
    <>
      <Script id="linkedin-insight-tag" strategy="afterInteractive">
        {`
          _linkedin_partner_id = "${linkedinPartnerId}";
          window._linkedin_data_partner_ids = window._linkedin_data_partner_ids || [];
          window._linkedin_data_partner_ids.push(_linkedin_partner_id);
          (function(l) {
          if (!l){window.lintrk = function(a,b){window.lintrk.q.push([a,b])};
          window.lintrk.q=[]}
          var s = document.getElementsByTagName("script")[0];
          var b = document.createElement("script");
          b.type = "text/javascript";b.async = true;
          b.src = "https://snap.licdn.com/li.lms-analytics/insight.min.js";
          s.parentNode.insertBefore(b, s);})(window.lintrk);
        `}
      </Script>
      <noscript>
        <img
          height="1"
          width="1"
          style={{ display: 'none' }}
          alt=""
          src={`https://px.ads.linkedin.com/collect/?pid=${linkedinPartnerId}&fmt=gif`}
        />
      </noscript>
    </>
  );
}
