'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './ContactFooter.module.css';

const email = 'hilworking0110@gmail.com';
const profiles = [
  {
    name: 'LinkedIn', handle: 'hilmyfebrian-hildev', url: 'https://linkedin.com/in/hilmyfebrian-hildev',
    icon: <path fillRule="evenodd" d="M3 1h18a2 2 0 0 1 2 2v18a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2ZM5 9v10h3V9Zm1.5-5a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 1 0 0-3.6ZM10 9v10h3v-5.4c0-2.9 3.5-3.1 3.5 0V19h3v-6.2c0-4.8-4.8-4.8-6.5-2.5V9Z"/>,
  },
  {
    name: 'GitHub', handle: 'Hilll19', url: 'https://github.com/Hilll19',
    icon: <path d="M12 .7a11.5 11.5 0 0 0-3.64 22.41c.58.11.79-.25.79-.55v-2.14c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.69 1.25 3.35.95.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.76 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.24 2.76.12 3.05a4.45 4.45 0 0 1 1.19 3.09c0 4.41-2.7 5.38-5.26 5.67.41.36.78 1.06.78 2.14v3.15c0 .3.21.66.79.55A11.5 11.5 0 0 0 12 .7Z"/>,
  },
  {
    name: 'Instagram', handle: 'hlmyfe', url: 'https://www.instagram.com/hlmyfe/',
    icon: <><g stroke="currentColor" strokeWidth="2.1" fill="none"><rect x="2" y="2" width="20" height="20" rx="6"/><circle cx="12" cy="12" r="4.7"/></g><circle cx="18" cy="6" r="1.4"/></>,
  },
];

function FactoryLine() {
  return <div className={styles.road} aria-hidden="true">
    <svg className={styles.skyline} viewBox="0 0 1200 90" preserveAspectRatio="xMidYMax slice">
      <defs>
        <pattern id="lit-windows" width="16" height="12" patternUnits="userSpaceOnUse">
          <path fill="#7296ac" d="M0 0h10v5H0z"/>
        </pattern>
      </defs>
      <path fill="#304657" d="M0 90V52h94V30h32v22h47v18h155V50h38V28h54v41h90V58h109V42h65v17h197V37h91V24h38v44h70V48h120v42Z"/>
      <path fill="#192c3c" stroke="#547184" d="M-1 90V72h73V45l36-14v14l36-14v14l36-14v41h59V55h62v24h101V56h40V16h10v40h15V6h10v50h39v17h74V56l37-16v16l37-16v16l37-16v33h95V57h44V32h12v25h67v19h151V46h130v44Z"/>
      <path fill="url(#lit-windows)" d="M80 48h92v15H80zM415 60h95v6h-95zM600 60h94v6h-94zM810 60h98v6h-98zM1088 60h112v16h-112z"/>
      <path stroke="#ffbc78" strokeWidth="4" d="M442 22h10m15-10h10m-381 51h10m526 0h10m200-25h10m252 25h10"/>
    </svg>
    <svg className={styles.truck} viewBox="0 0 84 34">
      <path fill="#f1954b" d="M1 14h32V3h19l10 11 11 2v11H1Z"/>
      <path fill="#203648" d="M37 6h13l7 8H37Z"/>
      <path stroke="#ffe8bc" strokeWidth="4" d="M68 19h6M39 1h7"/>
      <path fill="#ffd08c" opacity=".28" d="m74 17 10-4v11l-10-3Z"/>
      {[16,57].map(x => <circle key={x} cx={x} cy="26" r="6" fill="#0d1924" stroke="#899bab" strokeWidth="2"/>)}
    </svg>
  </div>;
}

export default function ContactFooter() {
  const [status, setStatus] = useState('');
  const link = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    if (!status) return;
    const timer = setTimeout(() => setStatus(''), 3000);
    return () => clearTimeout(timer);
  }, [status]);
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email);
      setStatus('Email copied');
    } catch {
      if (link.current) window.getSelection()?.selectAllChildren(link.current);
      setStatus('Select and copy the address');
    }
  }
  return <footer id="contact" className={styles.footer} aria-labelledby="contact-heading">
    <div className="shell">
      <div className={styles.main}>
        <div>
          <h2 id="contact-heading">Get in touch<span>.</span></h2>
          <p>Have a project in manufacturing or SAP integration, or a full-stack role in mind? Send me an email.</p>
          <div className={styles.mail}>
            <a ref={link} href={'mailto:' + email}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/></svg>
              {email}
            </a>
            <button type="button" onClick={copyEmail} aria-label="Copy email address" title="Copy email address">
              <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="3"/><path d="M15 5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2"/></svg>
            </button>
            <span role="status">{status}</span>
          </div>
        </div>
        <nav className={styles.social} aria-label="Social profiles">
          {profiles.map(profile => <a key={profile.name} href={profile.url} target="_blank" rel="noopener noreferrer">
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">{profile.icon}</svg>
            <strong>{profile.name}</strong><span>@{profile.handle}</span><i aria-hidden="true">↗</i>
          </a>)}
        </nav>
      </div>
    </div>
    <FactoryLine/>
    <div className={styles.base}>
      <div className="shell"><span>© {new Date().getFullYear()} Hilmy Febrian</span><a href="#home">Back to top <span aria-hidden="true">↑</span></a></div>
    </div>
  </footer>;
}
