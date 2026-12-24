import React from 'react';

const CLIENTS = [
  { name: 'FinQy', src: '/assets/img/client-finqy.png', width: 140, height: 48 },
  { name: 'Zoftware', src: '/assets/img/client-zoftware.png', width: 150, height: 48 },
  { name: 'PolicyX', src: '/assets/img/client-policyx.jpg', width: 145, height: 48 },
  { name: 'Credilio', src: '/assets/img/client-credilio.svg', width: 140, height: 48 },
  { name: 'Kajaria', src: '/assets/img/client-kajaria.png', width: 145, height: 48 },
  { name: 'Level Debt', src: '/assets/img/client-leveldebt.jpg', width: 145, height: 48 },
  { name: 'Clarity', src: '/assets/img/client-clarit.webp', width: 140, height: 48 },
];

export default function RevampClientMarquee() {
  return (
    <section
      className="rg-v2-section rg-v2-clients"
      id="clients-v2"
      aria-label="Trusted by our clients"
    >
      <div className="rg-v2-container">
        <div className="rg-v2-clients__head">
          <span className="rg-v2-contact__eyebrow-line">Trusted By Industry Leaders</span>
          <h2 className="rg-v2-clients__title">Our Clients</h2>
        </div>
      </div>

      <div className="rg-v2-marquee">
        <div className="rg-v2-marquee__track">
          {CLIENTS.map((client) => (
            <span key={client.name} className="rg-v2-logo-chip">
              <img
                src={client.src}
                alt={client.name}
                width={client.width}
                height={client.height}
                loading="lazy"
                className="rg-v2-logo-chip__img"
              />
            </span>
          ))}

          {CLIENTS.map((client) => (
            <span key={`${client.name}-dup`} className="rg-v2-logo-chip" aria-hidden="true">
              <img
                src={client.src}
                alt=""
                width={client.width}
                height={client.height}
                loading="lazy"
                className="rg-v2-logo-chip__img"
              />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
