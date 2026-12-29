'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { MotionConfig, motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import { experience, projects, skills } from '@/lib/content';
import ModelStage from './ModelStage';
import FactoryYard from './FactoryYard';
import type { StationId } from '@/lib/yard';

type Project = (typeof projects)[number];
const email = 'hilworking0110@gmail.com';
const cv = '/CV-Mochamad-Hilmy-Febrian-Eka-Cahyadi.pdf';
const notes = {
  mes: 'Press, conveyor & operator terminal',
  gateway: 'Gateway switch & backend servers',
  sap: 'Purchase orders & approval seal',
  warehouse: 'Storage racks & receiving tote',
  tracker: 'Polyboxes with identification tags',
  billing: 'Registration documents & debit card',
};
const projectBrief = {
  mes: { context: 'Manufacturing execution', summary: 'I connected stamping, assembly, and welding lines to live production monitoring. Machine counts trigger Kanban label printing by lot and feed production confirmations into SAP ECC.', result: 'Kanban label printing and SAP confirmations automated' },
  gateway: { context: 'Logistics infrastructure', summary: 'I put e-Manifest, Speed, and SMART LMS behind a single gateway on Google Cloud and automated their deployments.', result: '3 backend systems behind one gateway' },
  sap: { context: 'SAP procurement', summary: 'I built a web app for purchase requests and orders using SAP ECC APIs, then extended it to support nine Dharma Group subsidiaries.', result: 'SAP license use at TCH fell from 50 to 35 seats' },
  warehouse: { context: 'Warehouse operations', summary: 'I built barcode receiving and stock tracking for the warehouse, plus a planning tool for stock levels and replenishment.', result: '2 warehouse apps with stock synchronized to SAP' },
  tracker: { context: 'Returnable packaging', summary: 'I used QR codes to identify boxes and Kanban codes to identify what they carry, then validated the workflow before field rollout.', result: '20,000–30,000 polyboxes in scope' },
  billing: { context: 'Registration and billing', summary: 'I built CITIFIN’s Hajj registration platform, including billing, debit card generation, and PDF documents.', result: 'Billing and document generation automated' },
};

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return <span aria-hidden="true" className="arrow">{diagonal ? '↗' : '→'}</span>;
}

function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={false}
      whileInView={{ y: [18, 0] }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

function CaseStudy({ project, close }: { project: Project; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialog.current?.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = overflow; };
  }, []);

  return (
    <dialog
      ref={dialog}
      className="case-study"
      aria-labelledby="case-title"
      onClose={close}
      onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}
    >
      <div className="case-toolbar">
        <span className="small-label">{projectBrief[project.type].context}</span>
        <button type="button" className="outline-button" onClick={() => dialog.current?.close()} autoFocus>Close <span aria-hidden="true">×</span></button>
      </div>
      <div className="case-body">
        <p className="small-label">{project.company}</p>
        <h2 id="case-title">{project.name}</h2>
        <p className="case-result">{projectBrief[project.type].result}</p>
        <p className="case-intro">{project.detail}</p>
        <figure className={`case-art art-${project.type}`}>
          <ModelStage name={project.type} interactive />
          <figcaption>Concept model · {notes[project.type]}</figcaption>
        </figure>
        {project.sections.map(section => (
          <section className="case-section" key={section.title}>
            <h3>{section.title}</h3>
            <ul>{section.points.map(point => <li key={point}>{point}</li>)}</ul>
          </section>
        ))}
        <section className="case-outcome">
          <h3>Outcome</h3>
          <p>{project.outcome}</p>
        </section>
        <section className="case-section">
          <h3>System flow</h3>
          <ol className="flow-list">{project.flow.map(step => <li key={step}>{step}</li>)}</ol>
        </section>
        <section className="case-section">
          <h3>Tech stack</h3>
          <p>{project.stack.join(' · ')}</p>
        </section>
      </div>
    </dialog>
  );
}

export default function StudioPortfolio() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [menuOpen, setMenuOpen] = useState(false);
  const [selected, setSelected] = useState<Project | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 160, damping: 28, restDelta: 0.001 });
  const openStation = useCallback((station: StationId) => {
    const project = projects.find(item => item.type === station);
    if (!project) return;
    trigger.current = document.activeElement instanceof HTMLButtonElement ? document.activeElement : null;
    setSelected(project);
  }, []);

  useEffect(() => {
    try {
      if (localStorage.getItem('hilmyfe-theme') === 'dark') {
        setTheme('dark');
        document.documentElement.dataset.theme = 'dark';
      }
    } catch { /* The theme is still available for the current visit. */ }
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        menuButton.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  function toggleTheme() {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('hilmyfe-theme', next); } catch { /* In-memory preference still works. */ }
  }

  return (
    <MotionConfig reducedMotion="user">
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site-header yard-header">
        <div className="header-inner shell">
          <a className="brand" href="#home" onClick={() => setMenuOpen(false)}>
            <span className="brand-mark" aria-hidden="true">hf</span> Hilmy Febrian
          </a>
          <nav id="navigation" aria-label="Main navigation" className={menuOpen ? 'nav open' : 'nav'}>
            <a href="#home" onClick={() => setMenuOpen(false)}>Explore</a>
            <a href="#works" onClick={() => setMenuOpen(false)}>Work</a>
            <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
            <a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
          </nav>
          <div className="header-actions">
            <button className="theme-button" type="button" onClick={toggleTheme} aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}>
              <span aria-hidden="true">{theme === 'light' ? '☾' : '☀'}</span>
              <span>{theme === 'light' ? 'Dark' : 'Light'}</span>
            </button>
            <button ref={menuButton} type="button" className="menu-button" aria-expanded={menuOpen} aria-controls="navigation" onClick={() => setMenuOpen(!menuOpen)}>
              {menuOpen ? 'Close' : 'Menu'}
            </button>
          </div>
        </div>
        <motion.div className="reading-progress" style={{ scaleX: reduced ? scrollYProgress : progress }} aria-hidden="true" />
      </header>

      <main id="main">
        <FactoryYard dark={theme === 'dark'} paused={!!selected} onOpen={openStation} />

        <section id="works" className="work-section shell" aria-labelledby="work-heading">
          <Reveal className="section-heading">
            <h2 id="work-heading">Projects I built</h2>
            <p>Explore what each system does and how it helped the teams using it.</p>
          </Reveal>
          <div className="project-grid">
            {projects.map(project => (
              <Reveal key={project.id} className={`project-cell project-${project.type}`}>
                <article className="project">
                  <div className={`project-art art-${project.type}`}>
                    <ModelStage name={project.type} />
                  </div>
                  <div className="project-info">
                    <p className="project-context">{projectBrief[project.type].context}</p>
                    <h3>{project.name}</h3>
                    <p className="project-client">{project.company}</p>
                    <p className="project-summary">{projectBrief[project.type].summary}</p>
                    <p className="project-result"><span aria-hidden="true">↳</span> {projectBrief[project.type].result}</p>
                    <div className="project-bottom">
                      <button type="button" className="project-link" aria-label={`Read case study: ${project.name}`} onClick={event => {
                        trigger.current = event.currentTarget;
                        setSelected(project);
                      }}>Read case study <Arrow diagonal /></button>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        <section id="about" className="about-section" aria-labelledby="about-heading">
          <div className="shell about-inner">
            <Reveal className="about-intro">
              <h2 id="about-heading">About Hilmy</h2>
              <p>I work in system development at PT Trimitra Chitrahasta, connecting automotive production lines to SAP ECC. I build tools that turn machine counts into live OEE dashboards, Kanban labels, and SAP production confirmations.</p>
              <p>I also build SAP-integrated procurement and warehouse systems and test production and purchasing workflows in SAP QAS.</p>
              <a className="text-button" href={cv} download>Download CV (PDF) <span aria-hidden="true">↓</span></a>
            </Reveal>
            <Reveal className="experience">
              <h3>Experience</h3>
              <div className="timeline current-experience">
                <p className="experience-date">{experience[0][0]}</p>
                <strong>{experience[0][1]}</strong>
                <p>{experience[0][2]}</p>
              </div>
              <details className="profile-details">
                <summary>Previous roles <span>{experience.length - 1}</span></summary>
                <ol className="timeline">
                  {experience.slice(1).map(([date, role, company, description]) => (
                    <li key={date}><span className="experience-date">{date}</span><strong>{role}</strong><p>{company}</p><p>{description}</p></li>
                  ))}
                </ol>
              </details>
            </Reveal>
            <Reveal className="profile-facts">
              <article>
                <h3>INDI 4.0 Award 2026</h3>
                <p>Contributed to PT Trimitra Chitrahasta’s DX team, which earned recognition from Indonesia’s Ministry of Industry in Supply Chain Management and achieved an INDI 4.0 assessment score above 3.</p>
              </article>
              <article>
                <h3>Education</h3>
                <p>Bachelor of Computer Science, President University</p>
                <p>Sep 2021 – Dec 2024 · GPA 3.73/4.00</p>
              </article>
              <article>
                <h3>Professional development</h3>
                <p>Cyber Security Engineer Bootcamp, Batch 18 · Merdeka Siber · Oct 2025</p>
              </article>
            </Reveal>
            <Reveal className="toolkit">
              <details className="profile-details">
                <summary>Technical toolkit <span>{skills.length} areas</span></summary>
                <dl>{skills.map(([label, ...items]) => <div key={label}><dt>{label}</dt><dd>{items.join(' · ')}</dd></div>)}</dl>
              </details>
              <p className="profile-languages">Indonesian · Native<br />English · Professional working proficiency</p>
            </Reveal>
          </div>
        </section>

        <section id="contact" className="contact-section" aria-labelledby="contact-heading">
          <Reveal className="shell contact-inner">
            <div>
              <h2 id="contact-heading">Get in touch</h2>
              <p>For manufacturing systems, SAP integrations, or full-stack roles, email me directly.</p>
              <a className="contact-email" href={`mailto:${email}`}>{email} <Arrow diagonal /></a>
            </div>
            <div className="socials">
              <a href="https://github.com/Hilll19" target="_blank" rel="noreferrer">GitHub <Arrow diagonal /></a>
              <a href="https://linkedin.com/in/hilmyfebrian-hildev" target="_blank" rel="noreferrer">LinkedIn <Arrow diagonal /></a>
            </div>
          </Reveal>
        </section>
      </main>

      <footer className="site-footer"><div className="shell"><span>© {new Date().getFullYear()} Hilmy Febrian</span><a href="#home">Back to top <span aria-hidden="true">↑</span></a></div></footer>
      {selected && <CaseStudy project={selected} close={() => {
        setSelected(null);
        trigger.current?.focus();
      }} />}
    </MotionConfig>
  );
}
