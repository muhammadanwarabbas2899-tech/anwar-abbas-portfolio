import { useEffect, useState } from "react";
import { ArrowDownRight, ArrowUpRight, AtSign, Github, Menu, X, MoveUpRight, Sparkles } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import Admin from "./Admin";
import Assistant from "./Assistant";
import Feedback from "./Feedback";
import ContactForm from "./ContactForm";

const projects = [
  {
    number: "01",
    type: "DIGITAL STUDIO · IN PROGRESS",
    title: "Sixora Technologies",
    description: "A small technology studio exploring web experiences, practical digital services, and products built around real problems.",
    tags: ["Studio", "Web development", "Team"],
    link: "https://portfolio.sixoratechnologies.wuaze.com/",
    mark: "SIXORA",
    visual: "sixora"
  },
  {
    number: "02",
    type: "EDUCATION · WEBSITE",
    title: "Dawn Public School",
    description: "A school website designed to make its learning community, achievements, admissions, and updates easier to discover.",
    tags: ["Education", "Web design", "Cloudflare"],
    link: "https://dawn-public-school.pages.dev/",
    mark: "DAWN",
    visual: "dawn"
  },
  {
    number: "03",
    type: "EXPERIMENT · AUTOMATION",
    title: "NotReal AI",
    description: "An exploration of a free-first content workflow: research, scripting, narration, visuals, and repeatable production.",
    tags: ["AI workflows", "Automation", "Video"],
    link: "",
    mark: "N/AI",
    visual: "notreal"
  }
];

const capabilities = [
  ["01", "Web development", "Building responsive interfaces and practical web experiences."],
  ["02", "Product thinking", "Turning a rough idea into a clear, usable product direction."],
  ["03", "AI & automation", "Exploring ways to connect tools and reduce repetitive work."],
  ["04", "Creative problem-solving", "Learning fast, testing ideas, and improving through iteration."]
];

function App() {
  return window.location.pathname.startsWith("/admin") ? <Admin /> : <Portfolio />;
}

function Portfolio() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [liveProjects, setLiveProjects] = useState(projects);
  const [scroll, setScroll] = useState(0);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    fetch("/api/public").then(r => r.ok ? r.json() : null).then(data => {
      if (data && Array.isArray(data.projects) && data.projects.length) {
        setLiveProjects(data.projects.map((p: any, index: number) => ({
          number: String(index + 1).padStart(2, "0"), type: p.category, title: p.title,
          description: p.description, tags: p.tags, link: p.url, mark: p.title.split(/\\s+/).map((part: string) => part[0]).join("").slice(0, 5).toUpperCase(), visual: p.visual
        })));
      }
    }).catch(() => undefined);
  }, []);

  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScroll(max > 0 ? window.scrollY / max : 0);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  useEffect(() => {
    document.body.classList.toggle("menu-is-open", menuOpen);
    return () => document.body.classList.remove("menu-is-open");
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="site-shell">
      <div className="reading-progress" style={{ transform: `scaleX(${scroll})` }} />
      <header className="site-header">
        <a className="wordmark" href="#top" aria-label="Anwar Abbas home" onClick={closeMenu}>
          <span className="wordmark-symbol">A<span>.</span></span>
          <span className="wordmark-name">ANWAR ABBAS<small>INDEPENDENT BUILDER</small></span>
        </a>
        <nav className={menuOpen ? "main-nav is-open" : "main-nav"} aria-label="Main navigation">
          <a href="#work" onClick={closeMenu}>Selected work <span>01</span></a>
          <a href="#about" onClick={closeMenu}>About <span>02</span></a>
          <a href="#approach" onClick={closeMenu}>Approach <span>03</span></a>
          <a className="nav-contact" href="#contact" onClick={closeMenu}>Let's talk <ArrowUpRight size={15} /></a>
        </nav>
        <button className="menu-toggle" aria-label={menuOpen ? "Close menu" : "Open menu"} onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X /> : <Menu />}
        </button>
      </header>

      <main id="top">
        <section className="hero section-wrap">
          <div className="hero-topline">
            <span><i className="status-dot" /> OPEN TO THOUGHTFUL COLLABORATIONS</span>
            <span className="hero-location">DERA ALLAH YAR, PAKISTAN <span>↗</span></span>
          </div>
          <div className="hero-grid">
            <div className="hero-copy">
              <motion.p className="eyebrow" initial={reduceMotion ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
                DEVELOPER · FOUNDER · CURIOUS MIND
              </motion.p>
              <motion.h1 initial={reduceMotion ? false : { opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.08 }}>
                Making the<br />digital feel <em>human.</em>
              </motion.h1>
              <motion.div className="hero-bottom" initial={reduceMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.7, delay: 0.35 }}>
                <p>I’m Anwar — a developer and builder interested in thoughtful design, useful technology, and ideas that make a difference.</p>
                <a className="round-link" href="#work" aria-label="Explore selected work"><ArrowDownRight size={22} /></a>
              </motion.div>
            </div>
            <motion.div className="hero-art" initial={reduceMotion ? false : { opacity: 0, scale: 0.94, rotate: 3 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ duration: 1, delay: 0.2, ease: [0.2, 0.75, 0.25, 1] }}>
              <div className="art-orbit orbit-one" />
              <div className="art-orbit orbit-two" />
              <div className="art-cross cross-one" />
              <div className="art-cross cross-two" />
              <div className="art-core"><span>A</span><i>BUILD / LEARN / REPEAT</i></div>
              <div className="art-label label-top">IDEAS INTO INTERFACES</div>
              <div className="art-label label-bottom">CURIOUS BY DEFAULT — ALWAYS IN PROGRESS</div>
              <div className="art-coordinate">BALOCHISTAN<br />PAKISTAN</div>
              <div className="art-stamp"><Sparkles size={15} /> OPEN TO<br />POSSIBILITY</div>
            </motion.div>
          </div>
          <div className="hero-index"><span>SCROLL TO EXPLORE</span><span>01 / 04</span></div>
        </section>

        <section className="intro-strip">
          <div className="section-wrap intro-inner">
            <span className="mono-label">A NOTE ON MY WORK</span>
            <p>Curiosity is the starting point.<br /><em>Clarity is the craft.</em></p>
            <span className="intro-aside">I like making complex things<br />feel a little more simple.</span>
          </div>
        </section>

        <section className="work-section section-wrap" id="work">
          <div className="section-heading">
            <div><span className="mono-label">01 — SELECTED WORK</span><h2>Ideas, made <em>real.</em></h2></div>
            <p>A few projects and experiments<br />from my learning journey.</p>
          </div>
          <div className="project-list">
            {liveProjects.map((project, index) => (
              <article className={`project-card ${project.visual}`} key={project.number}>
                <div className="project-meta"><span>{project.number} / {String(liveProjects.length).padStart(2, "0")}</span><span>{project.type}</span></div>
                <div className="project-body">
                  <div className="project-visual" aria-hidden="true">
                    <div className="visual-grid" />
                    <span className="visual-mark">{project.mark}</span>
                    <span className="visual-caption">{project.visual === "sixora" ? "TECHNOLOGY, WITH INTENTION." : project.visual === "dawn" ? "A PLACE TO GROW." : "MAKE THE PROCESS SMARTER."}</span>
                    <span className="visual-orb" />
                    <span className="visual-line" />
                  </div>
                  <div className="project-info">
                    <h3>{project.title}</h3>
                    <p>{project.description}</p>
                    <div className="tag-row">{project.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
                    {project.link ? <a className="text-link" href={project.link} target="_blank" rel="noreferrer">Explore project <ArrowUpRight size={16} /></a> : <span className="project-status">EXPERIMENT IN DEVELOPMENT</span>}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="about-section" id="about">
          <div className="section-wrap about-grid">
            <div className="about-heading"><span className="mono-label">02 — A LITTLE ABOUT ME</span><h2>Still learning.<br /><em>Always building.</em></h2></div>
            <div className="about-copy">
              <p className="about-lead">I’m Anwar Abbas, based in Balochistan, Pakistan. I’m currently studying in the ICS programme while building projects that help me turn curiosity into practical skills.</p>
              <p>My path sits somewhere between code, design, and experimentation. I enjoy understanding how things work, bringing people together around ideas, and improving a product one thoughtful decision at a time.</p>
              <div className="about-facts">
                <div><span>BASED IN</span><strong>Balochistan, PK</strong></div>
                <div><span>CURRENTLY</span><strong>Grade 11 · ICS</strong></div>
                <div><span>FOCUS</span><strong>Web & emerging tech</strong></div>
              </div>
              <a className="text-link dark-link" href="https://github.com/muhammadanwarabbas2899-tech" target="_blank" rel="noreferrer">Find me on GitHub <ArrowUpRight size={16} /></a>
            </div>
          </div>
        </section>

        <section className="approach-section section-wrap" id="approach">
          <div className="section-heading">
            <div><span className="mono-label">03 — WHAT I BRING</span><h2>How I like to <em>work.</em></h2></div>
            <p>Not a list of buzzwords.<br />Just the things I care about.</p>
          </div>
          <div className="capability-list">
            {capabilities.map(([number, title, description]) => (
              <div className="capability" key={number}>
                <span className="cap-number">{number}</span><h3>{title}</h3><p>{description}</p><ArrowUpRight className="cap-arrow" size={19} />
              </div>
            ))}
          </div>
          <div className="principle-note"><span>MY WORKING PRINCIPLE</span><p>Stay curious. Make it useful. Sweat the details.</p><span className="principle-star">✳</span></div>
        </section>

        <Feedback />

        <section className="contact-section" id="contact">
          <div className="section-wrap contact-inner">
            <span className="mono-label">04 — HAVE SOMETHING IN MIND?</span>
            <h2>Let's make<br /><em>something matter.</em></h2>
            <div className="contact-bottom">
              <p>Have a project, an idea, or simply want to connect? I’m open to thoughtful conversations and opportunities to learn and build.</p>
              <a className="contact-button" href="#contact-form"><span>Start a conversation</span><ArrowUpRight size={20} /></a>
            </div>
            <div className="contact-decoration">A<span>.</span></div>
          </div>
        </section>
        <ContactForm />
      </main>

      <Assistant />
      <footer className="site-footer section-wrap">
        <a className="footer-brand" href="#top">ANWAR ABBAS<span>© {new Date().getFullYear()}</span></a>
        <span className="footer-note">DESIGNED WITH INTENTION. BUILT TO KEEP EVOLVING.</span>
        <div className="footer-links">
          <a href="https://github.com/muhammadanwarabbas2899-tech" target="_blank" rel="noreferrer" aria-label="GitHub"><Github size={17} /></a>
          <a href="mailto:sixoratechnologies@gmail.com" aria-label="Email"><AtSign size={17} /></a>
          <a href="#top" aria-label="Back to top"><MoveUpRight size={17} /></a>
        </div>
      </footer>
    </div>
  );
}

export default App;