'use client';

import { useEffect, useRef, useState } from 'react';
import { experience, skills } from '@/lib/content';
import Lanyard from './Lanyard';
import styles from './About.module.css';

const portrait = '/about/portrait.jpg';
const highlights = [
  {
    key: 'award', title: 'INDI 4.0 Award 2026', subtitle: 'Supply Chain Management',
    detail: 'I contributed to PT Trimitra Chitrahasta’s DX team. Indonesia’s Ministry of Industry recognized our work in Supply Chain Management, and the company scored above 3 in its INDI 4.0 assessment.',
    icon: 'M8 13 6 22l6-3 6 3-2-9 M19 8a7 7 0 1 1-14 0 7 7 0 1 1 14 0Z M10 8l1.5 1.5L14.5 6',
  },
  {
    key: 'education', title: 'Education', subtitle: 'President University',
    detail: 'Bachelor of Computer Science at President University. September 2021 – December 2024 · GPA 3.73/4.00.',
    icon: 'M1 9l11-5 11 5-11 5L1 9ZM5 11v6q7 5 14 0v-6M22 10v7',
  },
  {
    key: 'development', title: 'Professional development', subtitle: 'Merdeka Siber · October 2025',
    detail: 'Cyber Security Engineer Bootcamp, Batch 18 · Merdeka Siber · October 2025.',
    icon: 'M12 2l9 4v5q-1 7-9 11-8-4-9-11V6l9-4ZM8 11l3 3 5-6',
  },
];

const descriptions: Record<string,string> = {
  'award.png': 'Hilmy with PT Trimitra Chitrahasta’s INDI 4.0 trophy and certificate',
  'education-1.png': 'Receiving my diploma at President University’s 20th graduation ceremony',
  'education-2.png': 'Shaking hands on stage at President University',
  'education-3.png': 'Graduation portrait with my President University diploma',
  'development.png': 'Merdeka Siber Cyber Security Engineer Batch 18 certificate of completion',
};

function PhotoDialog({ item, files, close }: {
  item: typeof highlights[number]; files: string[]; close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const file = files[index];
  const move = (step:number) => setIndex(i => (i + step + files.length) % files.length);
  useEffect(() => {
    dialog.current?.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previous; };
  }, []);
  return <dialog ref={dialog} className={styles.dialog} onClose={close} aria-labelledby="milestone"
    onKeyDown={e => {
      if (files.length > 1 && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
        e.preventDefault();
        move(e.key === 'ArrowLeft' ? -1 : 1);
      }
    }}
    onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }}>
    <article>
      <button className={styles.close} autoFocus type="button" aria-label="Close" onClick={() => dialog.current?.close()}>×</button>
      <h3 id="milestone">{item.title}</h3>
      {file ? <img className={files.length > 1 ? styles.slide : undefined} src={'/about/' + file} alt={descriptions[file] ?? item.title} /> :
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d={item.icon}/></svg>}
      {files.length > 1 && <div className={styles.gallery}>
        <button type="button" aria-label="Previous photo" onClick={() => move(-1)}>←</button>
        <span aria-live="polite">{index+1} / {files.length}</span>
        <button type="button" aria-label="Next photo" onClick={() => move(1)}>→</button>
      </div>}
      <p>{item.detail}</p>
      {item.key === 'development' && <a className={styles.certificate} href="/about/MS_BOCSE_18_COC_005.pdf" target="_blank" rel="noopener noreferrer">View certificate (PDF) ↗</a>}
    </article>
  </dialog>;
}

export default function About({ cv, photos }: { cv: string; photos: string[] }) {
  const [selected, select] = useState<typeof highlights[number]>();
  return <section id="about" className={styles.about} aria-labelledby="about-heading">
    <div className="shell">
      <div className={styles.hero}>
        <div className={styles.bio}>
          <span>About me</span>
          <h2 id="about-heading">I’m Hilmy<span>.</span></h2>
          <p>At PT Trimitra Chitrahasta (Dharma Group), I connect automotive production lines to SAP ECC. I turn machine counts into live OEE dashboards, printed Kanban labels and production confirmations.</p>
          <p>I also build purchasing and warehouse tools, and test production and procurement workflows in SAP QAS.</p>
          <a href={cv} download>Download CV (PDF) <span aria-hidden="true">↓</span></a>
        </div>
        <div className={styles.pass}><Lanyard photo={portrait}/></div>
      </div>
      <div className={styles.record}>
        <div>
          <h3>Experience</h3>
          <div className={styles.job}>
            <small>{experience[0][0]}</small><strong>{experience[0][1]}</strong>{experience[0][2]}
          </div>
          <details><summary>Previous roles ({experience.length - 1})</summary>
            {experience.slice(1).map(([date,role,company,description]) =>
              <div className={styles.job} key={date}><small>{date}</small><strong>{role}</strong>{company}<p>{description}</p></div>)}
          </details>
          <details><summary>Technical toolkit</summary>
            <dl>{skills.map(([label,...items]) => <div key={label}><dt>{label}</dt><dd>{items.join(' · ')}</dd></div>)}</dl>
          </details>
          <p className={styles.languages}>Indonesian · Native<br/>English · Professional working proficiency</p>
        </div>
        <div>
          <h3>Milestones</h3>
          {highlights.map(item => <button key={item.key} type="button" className={styles.row}
            aria-haspopup="dialog" onClick={() => select(item)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={item.icon}/></svg>
            <span><strong>{item.title}</strong>{item.subtitle}</span>
            <span aria-hidden="true">↗</span>
          </button>)}
        </div>
      </div>
    </div>
    {selected && <PhotoDialog item={selected} close={() => select(undefined)}
      files={photos.filter(name => name.toLowerCase().startsWith(selected.key))}/>}
  </section>;
}
