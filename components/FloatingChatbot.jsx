'use client';

import { useState, useRef, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { trackMetaCustom, trackEvent, trackLinkedInConversion } from '../lib/analytics/events';
import SvgIcon from './SvgIcon';

function getContextualPrompts(path = '') {
  if (path.includes('web-development')) {
    return [
      'How do website plans & timelines work?',
      'What tech stack do you use (Next.js/React)?',
      'Can you build custom corporate portals & web apps?',
      'How fast can you launch my website?',
    ];
  }
  if (path.includes('bookkeeping')) {
    return [
      'How do I book a consultation?',
      'Do you support Zoho Books, Tally & QuickBooks?',
      'How do monthly GSTR-1 & 3B reconciliations work?',
      'How does audit-ready Bookkeeping & Tax compliance work?',
    ];
  }
  if (path.includes('payroll')) {
    return [
      'How are monthly payroll plans scoped?',
      'What payroll data & balance statements are provided?',
      'How does statutory PF, ESIC & TDS compliance work?',
      'How do I book a payroll consultation?',
    ];
  }
  if (path.includes('vetting')) {
    return [
      'How does vendor & client vetting work?',
      'What do you check on a vendor?',
      'Which countries do you cover?',
      'How do I request a consultation?',
    ];
  }
  if (path.includes('bpo')) {
    return [
      'Tell me about 24/7 dual-shore customer care',
      'How does inbound SDR lead qualification work?',
      'What back office & KYC services do you offer?',
      'How do I request a strategy consultation?',
    ];
  }
  return [
    'How does custom website development work?',
    'How does monthly payroll management work?',
    'What 24/7 BPO & Customer Support services do you provide?',
    'How do I request a strategy consultation?',
  ];
}

function formatInline(text) {
  if (!text) return '';
  const tokens = [];
  const regex = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\)|https?:\/\/[^\s)]+|[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(text.substring(lastIndex, match.index));
    }
    const val = match[0];
    if (val.startsWith('**') && val.endsWith('**')) {
      tokens.push(<strong key={match.index}>{val.slice(2, -2)}</strong>);
    } else if (val.startsWith('[') && val.includes('](')) {
      const linkText = val.slice(1, val.indexOf(']('));
      const linkUrl = val.slice(val.indexOf('](') + 2, -1);
      tokens.push(
        <a key={match.index} href={linkUrl} target="_blank" rel="noopener noreferrer">
          {linkText}
        </a>
      );
    } else if (val.includes('@')) {
      tokens.push(
        <a key={match.index} href={`mailto:${val}`}>
          {val}
        </a>
      );
    } else {
      const cleanUrl = val.replace(/[.,;:!?]+$/, '');
      const trailingPunctuation = val.slice(cleanUrl.length);
      tokens.push(
        <a key={match.index} href={cleanUrl} target="_blank" rel="noopener noreferrer">
          {cleanUrl}
        </a>
      );
      if (trailingPunctuation) {
        tokens.push(trailingPunctuation);
      }
    }
    lastIndex = match.index + val.length;
  }

  if (lastIndex < text.length) {
    tokens.push(text.substring(lastIndex));
  }

  return tokens.length > 0 ? tokens : text;
}

function ChatMessageContent({ content }) {
  if (!content) return null;

  const normalized = content
    .replace(/\r\n/g, '\n')
    .replace(/([.!?])\s+(\*\*[A-Z][^*]+\*\*)/g, '$1\n\n$2\n')
    .replace(/\s*[•●]\s*/g, '\n• ')
    .replace(/(\*\*[A-Z][^*]+\*\*)\s+(•|\*\*)/g, '$1\n$2');

  const rawLines = normalized.split('\n').map((l) => l.trim()).filter(Boolean);

  const elements = [];
  let currentList = [];

  const flushList = () => {
    if (currentList.length > 0) {
      elements.push(
        <ul key={`list-${elements.length}`} className="chat-bubble-list">
          {currentList.map((item, i) => (
            <li key={i}>{formatInline(item)}</li>
          ))}
        </ul>
      );
      currentList = [];
    }
  };

  rawLines.forEach((line, idx) => {
    if (line.startsWith('•') || line.startsWith('- ') || line.startsWith('* ')) {
      const cleanItem = line.replace(/^[•\-\*]\s*/, '');
      currentList.push(cleanItem);
      return;
    }

    flushList();

    const headingMatch = line.match(/^\*\*([^*]+)\*\*:?$/);
    if (headingMatch && headingMatch[1].length < 75) {
      elements.push(
        <div key={`heading-${idx}`} className="chat-bubble-heading">
          {headingMatch[1]}
        </div>
      );
      return;
    }

    elements.push(
      <p key={`p-${idx}`} className="chat-bubble-p">
        {formatInline(line)}
      </p>
    );
  });

  flushList();

  const serviceUrlMatch = content.match(/https?:\/\/[^\s)]+(?:\/services\/[a-z0-9-]+|\/contact|\/vendor-client-vetting)/i);
  const hasWhatsApp = /wa\.me|\+91\s*98182\s*24995|9818224995/i.test(content);

  if (serviceUrlMatch || hasWhatsApp) {
    let btnLabel = 'Explore Service →';
    let localHref = '';
    let matchedUrl = '';

    if (serviceUrlMatch) {
      matchedUrl = serviceUrlMatch[0].replace(/[.,;:!?]+$/, '');
      localHref = matchedUrl.replace(/^https?:\/\/(?:www\.)?reddingtonglobal\.com/, '');

      if (matchedUrl.includes('web-development')) {
        btnLabel = 'View Website Plans →';
      } else if (matchedUrl.includes('saas-digital-solutions')) {
        btnLabel = 'Explore AI & Web Solutions →';
      } else if (matchedUrl.includes('bookkeeping-accountancy')) {
        btnLabel = 'Explore Bookkeeping →';
      } else if (matchedUrl.includes('payroll-compensation')) {
        btnLabel = 'Explore Payroll Services →';
      } else if (matchedUrl.includes('bpo-customer-service')) {
        btnLabel = 'Explore 24/7 Customer Support →';
      } else if (matchedUrl.includes('bpo-sales')) {
        btnLabel = 'Explore BPO Sales & Operations →';
      } else if (matchedUrl.includes('bpo-backoffice')) {
        btnLabel = 'Explore Back Office Solutions →';
      } else if (matchedUrl.includes('vendor-client-vetting')) {
        btnLabel = 'Explore Vendor & Client Vetting →';
      } else if (matchedUrl.includes('digital-marketing')) {
        btnLabel = 'Explore Digital Marketing →';
      } else if (matchedUrl.includes('recruitment-hiring')) {
        btnLabel = 'Explore Recruitment & Staffing →';
      } else if (matchedUrl.includes('contact')) {
        btnLabel = 'Request a Callback →';
      }
    }

    elements.push(
      <div key="action-cta-wrap" className="chat-bubble-cta-wrap">
        {serviceUrlMatch && (
          <a
            href={localHref || matchedUrl}
            className="chat-bubble-cta"
            onClick={() => {
              trackMetaCustom('ChatbotCtaClick', {
                destination: localHref || matchedUrl,
                cta_label: btnLabel,
              });
              trackLinkedInConversion('chatbotCtaClick');
              trackEvent('chatbot_cta_click', {
                destination: localHref || matchedUrl,
                cta_label: btnLabel,
              });
            }}
          >
            {btnLabel}
          </a>
        )}
        {hasWhatsApp && (
          <a
            href="https://wa.me/919818224995"
            target="_blank"
            rel="noopener noreferrer"
            className="chat-bubble-cta chat-bubble-cta--wa"
            onClick={() => {
              trackMetaCustom('ChatbotWhatsAppClick', { channel: 'whatsapp' });
              trackLinkedInConversion('chatbotWhatsAppClick');
              trackEvent('chatbot_whatsapp_click', { channel: 'whatsapp' });
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <SvgIcon name="message-circle" size={15} />
              Chat on WhatsApp (+91 98182 24995) →
            </span>
          </a>
        )}
      </div>
    );
  }

  return <>{elements}</>;
}

export default function FloatingChatbot() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content:
        "Hi! I'm Argo, Solutions Advisor at Reddington Global. How can I assist you with our BPO, Web Development, or Bookkeeping & Payroll services today? You can request a free 1-on-1 consultation anytime.",
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  // Hide on invoice download pages, admin portal, and dedicated ad landing pages
  if (pathname?.startsWith('/invoice') || pathname?.startsWith('/admin') || pathname?.startsWith('/ads-landing-pages')) {
    return null;
  }

  const sendMessage = async (textToSend) => {
    const userText = (textToSend || input).trim();
    if (!userText || loading) return;

    trackEvent('chatbot_message_sent', { query_length: userText.length });

    const newMessages = [...messages, { role: 'user', content: userText }];
    setMessages(newMessages);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages,
          currentPage: pathname,
        }),
      });

      const data = await res.json();
      if (data.message) {
        setMessages((prev) => [...prev, { role: 'assistant', content: data.message }]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            content: 'Sorry, I encountered an issue. Please reach out to sales@reddingtonglobal.com or try again.',
          },
        ]);
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Unable to reach the assistant right now. You can email sales@reddingtonglobal.com.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  return (
    <div className="floating-chat-container">
      {/* Floating launcher button directly above WhatsApp with Cutout Mascot */}
      <button
        type="button"
        className={`floating-ai-btn ${isOpen ? 'is-active' : ''}`}
        onClick={() => {
          const nextState = !isOpen;
          setIsOpen(nextState);
          if (nextState) {
            trackMetaCustom('ChatbotOpened', { page: pathname });
            trackLinkedInConversion('chatbotOpened');
            trackEvent('chatbot_open', { page: pathname });
          }
        }}
        aria-label="Open Reddington AI Assistant"
        id="floatingChatLauncher"
      >
        <span className="floating-ai-btn__mascot-wrap">
          <img
            src="/assets/img/mascot-symbol.webp"
            alt="Argo - Reddington Mascot"
            className="floating-ai-btn__mascot-img"
          />
          <span className="floating-ai-btn__online-dot" aria-hidden="true"></span>
        </span>
        <span className="floating-ai-btn__text">{isOpen ? 'Close' : 'Ask Argo'}</span>
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="floating-chat-window" role="dialog" aria-label="AI Chatbot">
          {/* Header */}
          <div className="floating-chat-header">
            <div className="floating-chat-header-info">
              <div className="floating-chat-avatar">
                <img
                  src="/assets/img/mascot-symbol.webp"
                  alt="Argo - Reddington AI Mascot"
                  className="floating-chat-avatar__img"
                />
              </div>
              <div>
                <div className="floating-chat-title">Argo · Reddington AI</div>
                <div className="floating-chat-status">
                  <span className="floating-chat-status-dot"></span> Online · Executive Advisor
                </div>
              </div>
            </div>
            <button
              type="button"
              className="floating-chat-close"
              onClick={() => setIsOpen(false)}
              aria-label="Close chat"
            >
              ✕
            </button>
          </div>

          {/* Messages */}
          <div className="floating-chat-messages">
            {/* Mascot Intro Card on first load - Full Desk Scene */}
            {messages.length === 1 && !loading && (
              <div className="chat-mascot-card">
                <div className="chat-mascot-card__banner">
                  <img
                    src="/assets/img/mascot-desk.png"
                    alt="Argo - Executive Snow Leopard Mascot at Desk"
                    className="chat-mascot-card__img"
                  />
                </div>
                <div className="chat-mascot-card__content">
                  <div className="chat-mascot-card__badge-row">
                    <span className="chat-mascot-card__badge">24/7 AI EXECUTIVE MASCOT</span>
                    <span className="chat-mascot-card__sub-badge">Live Support</span>
                  </div>
                  <h4 className="chat-mascot-card__title">Meet Argo · Solutions Advisor</h4>
                  <p className="chat-mascot-card__desc">
                    Seated at our operations desk with enterprise intelligence for BPO scaling, Web & AI development, and audit-ready finance.
                  </p>
                </div>
              </div>
            )}

            {messages.map((m, idx) => (
              <div key={idx} className={`chat-bubble-row ${m.role === 'user' ? 'is-user' : 'is-assistant'}`}>
                {m.role === 'assistant' && (
                  <div className="chat-bubble-avatar" aria-hidden="true">
                    <img
                      src="/assets/img/mascot-symbol.webp"
                      alt="Argo"
                      className="chat-bubble-avatar__img"
                    />
                  </div>
                )}
                <div className="chat-bubble">
                  <ChatMessageContent content={m.content} />
                </div>
              </div>
            ))}

            {loading && (
              <div className="chat-bubble-row is-assistant">
                <div className="chat-bubble-avatar" aria-hidden="true">
                  <img
                    src="/assets/img/mascot-symbol.webp"
                    alt="Argo"
                    className="chat-bubble-avatar__img"
                  />
                </div>
                <div className="chat-bubble chat-bubble-loading">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            )}

            {/* Quick starter chips */}
            {messages.length === 1 && !loading && (
              <div className="chat-quick-chips">
                <div className="chat-chips-label">Popular queries:</div>
                {getContextualPrompts(pathname).map((prompt, i) => (
                  <button
                    key={i}
                    type="button"
                    className="chat-chip-btn"
                    onClick={() => {
                      trackMetaCustom('ChatbotQuickPrompt', { prompt });
                      trackLinkedInConversion('chatbotQuickPrompt');
                      trackEvent('chatbot_quick_prompt', { prompt });
                      sendMessage(prompt);
                    }}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Footer */}
          <form className="floating-chat-footer" onSubmit={handleSubmit}>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about our services..."
              className="floating-chat-input"
              disabled={loading}
              autoFocus
            />
            <button
              type="submit"
              className="floating-chat-send"
              disabled={!input.trim() || loading}
              aria-label="Send message"
            >
              <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
              </svg>
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
