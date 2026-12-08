'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { CircleHelp, Flag, Headset, Mail, MessageCircle, Phone, X } from 'lucide-react';
import { apiJson } from '@/lib/authed-fetch';
import { supportLinks, supportMethods } from '@/lib/support-widget';
import './support-widget.css';

const icons = { Headset, MessageCircle, CircleHelp };
const methodIcons = { whatsapp: MessageCircle, phone: Phone, email: Mail, report: Flag, faq: CircleHelp };

export const supportSettingsChanged = 'shop99:support-settings-changed';

function foreground(color) {
  const [red, green, blue] = color.slice(1).match(/../g).map(pair => {
    const channel = parseInt(pair, 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return red * 0.2126 + green * 0.7152 + blue * 0.0722 > 0.179 ? '#000' : '#fff';
}

function SupportPanel({ config, pathname, references, offline, preview, close, id, heading, closeButton }) {
  const [category, setCategory] = useState('');
  const categories = [...new Set(config.categories.split(/\r?\n/).map(line => line.trim()).filter(Boolean))];
  const links = supportLinks(config, {
    pathname, ...references, category: categories.includes(category) ? category : '',
  });

  return <section id={id} aria-labelledby={heading} className="support-panel">
    <header className="support-panel-header">
      {config.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={config.image} src={config.image} alt="" width={36} height={36} referrerPolicy="no-referrer" onError={event => { event.currentTarget.hidden = true; }} />
      )}
      <h2 id={heading}>{config.name}</h2>
      <button type="button" ref={closeButton} aria-label="Close support" onClick={close}><X size={18} aria-hidden /></button>
    </header>
    {config.welcome && <p>{config.welcome}</p>}
    {offline && config.offline && <p role="status">{config.offline}</p>}
    {categories.length > 0 && (links.whatsapp || links.report) && <label className="support-category">
      Enquiry category
      <select value={categories.includes(category) ? category : ''} onChange={event => setCategory(event.target.value)}>
        <option value="">Choose a category</option>
        {categories.map(option => <option key={option}>{option}</option>)}
      </select>
    </label>}
    <ul className="support-actions">
      {Object.entries(links).filter(([, href]) => href).map(([method, href]) => {
        const Icon = methodIcons[method];
        const external = href.startsWith('https:');
        const label = <><Icon size={17} aria-hidden />{supportMethods[method]}</>;
        return <li key={method}>{preview ? <span>{label}</span> : (
          <a href={href} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined}>{label}</a>
        )}</li>;
      })}
    </ul>
    {config.hours && <p><strong>Business hours</strong><br />{config.hours}</p>}
  </section>;
}

function SupportControl({ config, pathname = '', offline = false, preview = false }) {
  const [open, setOpen] = useState(false);
  const [references, setReferences] = useState({});
  const button = useRef(null);
  const closeButton = useRef(null);
  const id = useId();
  const Icon = icons[config.icon];
  const close = () => {
    setOpen(false);
    button.current?.focus();
  };
  const toggle = () => {
    if (open) {
      close();
      return;
    }
    if (!preview) setReferences({
      pathname,
      invoice: document.querySelector('[data-support-invoice]')?.dataset.supportInvoice,
    });
    setOpen(true);
  };
  useEffect(() => {
    if (open) closeButton.current?.focus();
  }, [open]);

  return <div
    className={`support-control${preview ? ' support-preview' : ''}`}
    style={{ '--support-color': config.color, '--support-ink': foreground(config.color), '--support-height': `${config.position}dvh` }}
    onKeyDown={event => {
      if (open && event.key === 'Escape') {
        event.stopPropagation();
        close();
      }
    }}
  >
    <button className="support-trigger" type="button" ref={button} aria-label="POS Provider Support"
      aria-expanded={open} aria-controls={open ? id : undefined} onClick={toggle}>
      <Icon size={21} aria-hidden />
    </button>
    {open && <SupportPanel config={config} pathname={pathname} references={references.pathname === pathname ? {
      invoice: references.invoice,
    } : {}} offline={offline} preview={preview} close={close} id={id} heading={`${id}-title`} closeButton={closeButton} />}
  </div>;
}

export function SupportPreview({ config }) {
  return <SupportControl config={config} preview />;
}

export default function SupportWidget() {
  const pathname = usePathname();
  const [config, setConfig] = useState(null);
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    let pending;
    async function refresh() {
      pending?.abort();
      const controller = new AbortController();
      pending = controller;
      const { signal } = controller;
      setOffline(!navigator.onLine);
      try {
        const data = await apiJson('/api/support-widget', { signal, cache: 'no-store' });
        if (!signal.aborted) setConfig(data.widget);
      } catch (error) {
        if (!signal.aborted && (error.status === 401 || error.status === 403)) setConfig(null);
      }
    }
    refresh();
    const events = ['focus', 'online', 'offline', supportSettingsChanged];
    for (const event of events) window.addEventListener(event, refresh);
    return () => {
      pending?.abort();
      for (const event of events) window.removeEventListener(event, refresh);
    };
  }, [pathname]);

  return config ? <SupportControl config={config} pathname={pathname} offline={offline} /> : null;
}
