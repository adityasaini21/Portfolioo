import React, { useEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion'
import gsap from 'gsap'
import Lenis from 'lenis'
import { ArrowRight, ExternalLink, Mail, Code, Layout, Server, Database, Settings, GraduationCap, Award, Link, Cloud, Brain} from 'lucide-react'
import './App.css'

// --- Components ---

const playCinematicReveal = () => {
  const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
  if (!AudioContextClass) return;

  const ctx = new AudioContextClass();
  const masterGain = ctx.createGain();
  masterGain.connect(ctx.destination);
  masterGain.gain.setValueAtTime(0.15, ctx.currentTime); // Low volume as requested

  // 1. Subtle Swell (0.5s to 1.3s)
  const swellOsc = ctx.createOscillator();
  const swellGain = ctx.createGain();
  
  swellOsc.type = 'sine';
  swellOsc.frequency.setValueAtTime(80, ctx.currentTime + 0.5);
  swellOsc.frequency.exponentialRampToValueAtTime(160, ctx.currentTime + 1.3);
  
  swellGain.gain.setValueAtTime(0, ctx.currentTime + 0.5);
  swellGain.gain.linearRampToValueAtTime(0.4, ctx.currentTime + 1.3);
  swellGain.gain.linearRampToValueAtTime(0, ctx.currentTime + 1.4);

  swellOsc.connect(swellGain);
  swellGain.connect(masterGain);

  // 2. Soft Impact (1.3s)
  const impactOsc = ctx.createOscillator();
  const impactGain = ctx.createGain();
  
  impactOsc.type = 'sine';
  impactOsc.frequency.setValueAtTime(60, ctx.currentTime + 1.3);
  impactOsc.frequency.exponentialRampToValueAtTime(30, ctx.currentTime + 2.0);
  
  impactGain.gain.setValueAtTime(0.8, ctx.currentTime + 1.3);
  impactGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 2.0);

  impactOsc.connect(impactGain);
  impactGain.connect(masterGain);

  // Start and Stop
  swellOsc.start(ctx.currentTime + 0.5);
  swellOsc.stop(ctx.currentTime + 1.4);
  
  impactOsc.start(ctx.currentTime + 1.3);
  impactOsc.stop(ctx.currentTime + 2.0);
};

const CinematicIntro = ({ onComplete }: { onComplete: () => void }) => {
  return (
    <motion.div 
      className="cinematic-intro"
      initial={{ opacity: 1 }}
      exit={{ 
        opacity: 0,
        scale: 1.1,
        filter: "blur(20px)",
        transition: { duration: 1.2, ease: [0.22, 1, 0.36, 1] }
      }}
    >
      <div className="intro-content">
        <motion.h1 
          className="intro-title"
          initial={{ opacity: 0, y: 20, filter: "blur(10px)", scale: 0.95 }}
          animate={{ 
            opacity: 1, 
            y: 0, 
            filter: "blur(0px)", 
            scale: 1,
            transition: { duration: 1.5, ease: [0.22, 1, 0.36, 1] }
          }}
        >
          ADITYA SAINI
        </motion.h1>
        <motion.p 
          className="intro-subtitle"
          initial={{ opacity: 0, filter: "blur(5px)" }}
          animate={{ 
            opacity: 0.5, 
            filter: "blur(0px)",
            transition: { delay: 0.5, duration: 1.2, ease: "easeOut" }
          }}
        >
          BUILDING DIGITAL EXPERIENCES
        </motion.p>
      </div>
      
      <motion.div 
        className="intro-progress"
        initial={{ scaleX: 0 }}
        animate={{ 
          scaleX: 1,
          transition: { duration: 2.2, ease: "easeInOut" }
        }}
        onAnimationComplete={onComplete}
      />
    </motion.div>
  )
}

const EntryGate = ({ onEnter }: { onEnter: () => void }) => {
  return (
    <motion.div 
      className="entry-gate"
      exit={{ opacity: 0, transition: { duration: 0.8 } }}
    >
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
        style={{ textAlign: 'center' }}
      >
        <h2 className="gate-logo">ADITYA SAINI</h2>
        <button className="enter-btn" onClick={onEnter}>
          [ ENTER ]
        </button>
      </motion.div>
    </motion.div>
  )
}

const MagneticButton = ({ children, className = "", variant = "primary", onClick }: any) => {
  const ref = useRef<HTMLButtonElement>(null)
  const [position, setPosition] = useState({ x: 0, y: 0 })

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!ref.current) return
    const { clientX, clientY } = e
    const { left, top, width, height } = ref.current.getBoundingClientRect()
    const x = clientX - (left + width / 2)
    const y = clientY - (top + height / 2)
    setPosition({ x: x * 0.35, y: y * 0.35 })
  }

  const handleMouseLeave = () => setPosition({ x: 0, y: 0 })

  return (
    <motion.button
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      animate={{ x: position.x, y: position.y }}
      transition={{ type: "spring", stiffness: 200, damping: 20, mass: 0.1 }}
      className={`magnetic-btn ${variant === 'secondary' ? 'btn-secondary' : ''} ${className}`}
    >
      <span style={{ position: 'relative', zIndex: 10 }}>{children}</span>
      <motion.div 
        className="btn-glow" 
        animate={{ x: position.x * -0.5, y: position.y * -0.5 }}
      />
    </motion.button>
  )
}

const ProjectCard = ({ project, index }: any) => {
  const cardRef = useRef<HTMLAnchorElement>(null)
  const [rotate, setRotate] = useState({ x: 0, y: 0 })
  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ["start end", "end start"]
  })
  
  const yParallax = useTransform(scrollYProgress, [0, 1], [100, -100])
  const opacity = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0, 1, 1, 0])

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!cardRef.current) return
    const card = cardRef.current.getBoundingClientRect()
    const rotateX = (e.clientY - card.top - card.height / 2) / (card.height / 2) * -15
    const rotateY = (e.clientX - card.left - card.width / 2) / (card.width / 2) * 15
    setRotate({ x: rotateX, y: rotateY })
  }

  return (
    <motion.div 
      style={{ y: yParallax, opacity }}
      className="project-card-container perspective-container"
    >
      <motion.a
        href={project.demo}
        target="_blank"
        rel="noopener noreferrer"
        ref={cardRef}
        className="project-card-3d glass preserve-3d"
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setRotate({ x: 0, y: 0 })}
        animate={{ rotateX: rotate.x, rotateY: rotate.y }}
        transition={{ type: "spring", stiffness: 120, damping: 25 }}
        style={{ display: 'flex', textDecoration: 'none', color: 'inherit' }}
      >
        <div className="project-image-overlay" />
        <div className="project-info preserve-3d" style={{ transform: "translateZ(60px)" }}>
          <div className="project-meta">
            <span className="project-number">/ 0{index + 1}</span>
            <div className="project-line" />
          </div>
          <h3 className="project-title cinematic-text">{project.title}</h3>
          <p className="project-desc">{project.description}</p>
          <div className="tag-list">
            {project.tags.map((tag: string) => (
              <span key={tag} className="tag">{tag}</span>
            ))}
          </div>
        </div>
        
        <div
  className="project-link-btn glass preserve-3d"
  style={{ transform: "translateZ(40px)" }}
  onClick={(e) => {
    e.preventDefault();
    e.stopPropagation();
    window.open(project.github, "_blank");
  }}
>
  <motion.div whileHover={{ scale: 1.1, rotate: 45 }}>
    <ExternalLink size={20} />
  </motion.div>
</div>
      </motion.a>
    </motion.div>
  )
}

// --- Main App ---

const PROJECTS = [


  {
  title: 'NuKlean App',
  description: 'Cross-platform mobile application for a chemical products business featuring product catalog management, category browsing, cart system, order management, and admin controls with a modern user-friendly UI *In Progress*',
  tags: ['Flutter', 'Java', 'Spring Boot', 'PostgreSQL', 'REST API', 'JWT Authentication'],
  github: 'https://github.com/adityasaini21/cleaningbackend.git',
  demo: 'https://play.google.com/store/search?q=nuklean&c=apps&hl=en_IN'
},

  {
    title: 'OutreachKit',
    description: 'AI-powered outreach SaaS platform for automated recruiter outreach, AI-generated personalized emails, and live job discovery *In Progress*.',
    tags: ['React', 'Node.js', 'MongoDB', 'Gemini API', 'Tailwind CSS'],
    github: 'https://github.com/adityasaini21',
    demo: 'https://github.com/adityasaini21'
  },

{
  title: 'TaskFlow – Team Task Management',
  description: 'Full-stack MERN collaborative task management web application featuring project creation, task assignment, priority tracking, role-based access control (Admin/Member), and a real-time analytics dashboard.',
  tags: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'JWT Authentication', 'Context API', 'REST API', 'Mongoose', 'Railway'],
  github: 'https://github.com/adityasaini21/taskflow.git', 
  demo: 'https://taskflow-production-7242.up.railway.app/'   
},
 

  
  
  {
    title: 'Code Sync',
    description: 'Real-time collaborative coding platform with synchronized multi-user editing and live collaboration.',
    tags: ['React', 'Node.js', 'Socket.io', 'JWT Authentication'],
    github: 'https://github.com/adityasaini21/-Real_Time_CodeEditor.git',
    demo: 'https://github.com/adityasaini21/-Real_Time_CodeEditor.git'
  },

    {
    title: 'FlowForge Pipeline Builder',
    description: 'A modern ReactFlow-based workflow and pipeline builder with reusable node abstraction, dynamic text parsing, DAG validation, and FastAPI backend integration.',
    tags: ['React', 'Node.js', 'FastAPI', 'ReactFlow', 'Tailwind CSS'],
    github: 'https://github.com/adityasaini21/vectorshift.git',
    demo: 'https://frontend-gx3ao0ctl-adityasaini7408-4074s-projects.vercel.app/'
  },

  {
    title: 'Authentication Service',
    description: 'Secure authentication microservice with JWT authentication and role-based access control.',
    tags: ['Java', 'Spring Boot', 'JWT', 'MySQL'],
    github: 'https://github.com/adityasaini21/AuthService.git',
    demo: 'https://github.com/adityasaini21/AuthService.git'
  },
  {
    title: 'Park Here',
    description: 'Parking space booking platform helping users discover and reserve nearby parking spaces.',
    tags: ['React', 'Node.js', 'MongoDB'],
    github: 'https://github.com/adityasaini21/Park-Here.git',
    demo: 'https://github.com/adityasaini21/Park-Here.git'
  }
]

const SKILLS = [
  { category: 'Languages', icon: <Code size={20} />, items: ['Java', 'JavaScript', 'TypeScript', 'Python', 'C++'] },
  { category: 'Frontend', icon: <Layout size={20} />, items: ['React', 'Next.js', 'HTML', 'CSS', 'Tailwind CSS', 'Framer Motion'] },
  { category: 'Backend', icon: <Server size={20} />, items: ['Node.js', 'Express.js', 'Spring Boot', 'REST APIs'] },
  { category: 'Database', icon: <Database size={20} />, items: ['MongoDB', 'MySQL', 'Firebase', 'Redis'] },
  { category: 'AI / ML', icon: <Brain size={20} />, items: ['OpenAI API', 'LangChain', 'Hugging Face', 'Gemini API', 'Claude API', 'Prompt Engineering', 'RAG'] },
  { category: 'Tools', icon: <Settings size={20} />, items: ['Git', 'GitHub', 'VS Code', 'Postman', 'Figma', 'Docker'] },
  { category: 'Cloud', icon: <Cloud size={20} />, items: ['Vercel', 'Netlify', 'AWS (Basics)', 'Render'] },
]

function App() {
  const [hasInteracted, setHasInteracted] = useState(false)
  const [showIntro, setShowIntro] = useState(true)
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
  const cursorRef = useRef<HTMLDivElement>(null)
  const cursorOutlineRef = useRef<HTMLDivElement>(null)
  const lenisRef = useRef<Lenis | null>(null)

  useEffect(() => {
    // Detect if navigation is "back_forward" (Back button)
    const navEntries = window.performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
    if (navEntries.length > 0 && navEntries[0].type === 'back_forward') {
      setHasInteracted(true);
      setShowIntro(false);
    }
  }, []);

  const handleEnter = () => {
    setHasInteracted(true)
    playCinematicReveal()
  }

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY })
      
      const target = e.target as HTMLElement
      const isClickable = target.closest('button, a, .project-card-3d')

      if (cursorRef.current && cursorOutlineRef.current) {
        gsap.to(cursorRef.current, { 
          x: e.clientX, 
          y: e.clientY, 
          duration: 0,
          scale: isClickable ? 2 : 1
        })
        gsap.to(cursorOutlineRef.current, { 
          x: e.clientX, 
          y: e.clientY, 
          duration: 0.2,
          scale: isClickable ? 1.5 : 1,
          borderColor: isClickable ? 'rgba(255,255,255,0.8)' : 'rgba(255,255,255,0.5)'
        })
      }
    }

    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [])

  useEffect(() => {
    if (showIntro || !hasInteracted) return;

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    })
    lenisRef.current = lenis
    
    function raf(time: number) {
      lenis.raf(time)
      requestAnimationFrame(raf)
    }
    requestAnimationFrame(raf)

    return () => lenis.destroy()
  }, [showIntro, hasInteracted])

  const scrollToSection = (id: string) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(id, { offset: 0, duration: 1.5 })
    }
  }

  return (
    <>
      {/* Custom Cursor */}
      <div ref={cursorRef} className="cursor-dot" />
      <div ref={cursorOutlineRef} className="cursor-outline" />

      <AnimatePresence mode="wait">
        {!hasInteracted ? (
          <EntryGate key="gate" onEnter={handleEnter} />
        ) : showIntro ? (
          <CinematicIntro key="intro" onComplete={() => setShowIntro(false)} />
        ) : null}
      </AnimatePresence>

      <div className="app-container" style={{ opacity: (showIntro || !hasInteracted) ? 0 : 1, transition: 'opacity 1s ease' }}>
        {/* Dynamic Background */}
        <div className="bg-grid" />
        <motion.div 
          className="glow-orb" 
          animate={{
            x: mousePos.x - 400,
            y: mousePos.y - 400,
          }}
          transition={{ type: "tween", ease: "linear", duration: 0.1 }}
        />
        
        {/* Navigation */}
        <nav className="navbar">
          <motion.div 
            className="nav-logo"
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
            onClick={() => scrollToSection('body')}
          >
            ADITYA<span style={{ color: '#444' }}>.</span>
          </motion.div>
          <div className="nav-links" style={{ display: 'flex', gap: '2rem' }}>
            {[
              { label: 'About', id: '#about' },
              
              { label: 'Skills', id: '#skills' },
              { label: 'Experience', id: '#experience' },
              { label: 'Projects', id: '#projects' },
              { label: 'Education', id: '#education' },
              
              { label: 'Contact', id: '#contact' }
            ].map((item) => (
              <button 
                key={item.label}
                className="nav-link-btn"
                onClick={() => scrollToSection(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </nav>

        {/* Hero Section */}
        <header className="hero">
          <div className="hero-content">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <span className="hero-subtitle">Full Stack Developer | B.Tech CSE Graduate 2026</span>
            </motion.div>

            <h1 className="hero-title cinematic-text">
              ADITYA SAINI
            </h1>
            
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              style={{ fontSize: '1.25rem', color: 'var(--accent-muted)', marginBottom: '3rem' }}
            >
              Building scalable full-stack applications and AI-powered digital experiences.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.5 }}
              style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center' }}
            >
              <MagneticButton onClick={() => scrollToSection('#projects')}>
                View Projects <ArrowRight style={{ marginLeft: '12px', display: 'inline' }} size={20} />
              </MagneticButton>
              <MagneticButton variant="secondary" onClick={() => window.open('https://drive.google.com/file/d/1VOR9faNLxdeRWtrSSQdI9RWlVuCiKQuk/view?usp=sharing', '_blank')}>
                Download Resume <ArrowRight style={{ marginLeft: '12px', display: 'inline', transform: 'rotate(90deg)' }} size={20} />
              </MagneticButton>
            </motion.div>
          </div>

          <div className="scroll-indicator" onClick={() => scrollToSection('#projects')} style={{ cursor: 'pointer' }}>
            <div className="scroll-line" />
            <span className="scroll-text">Scroll Down</span>
          </div>
        </header>

        {/* About Section */}
        <section id="about" style={{ padding: '20vh 5vw', textAlign: 'center' }}>
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 1 }}
            >
              <span className="section-label">00 / Identity</span>
              <h2 className="cta-title cinematic-text">CRAFTING<br/>EXPERIENCES</h2>
              <div style={{ maxWidth: '800px', margin: '2rem auto', textAlign: 'left' }}>
                <p style={{ fontSize: '1.25rem', color: 'var(--accent-muted)', lineHeight: '1.8' }}>
                  

  I'm a Full Stack Developer passionate about building modern web applications and AI-powered tools — driven by curiosity, design, and a love for problem-solving.
  From scalable backends to immersive interfaces, I build things that are functional, human-centric, and memorable. I thrive at the intersection of logic and creativity, where clean code meets thoughtful design.


                </p>
                <p style={{ fontSize: '1.25rem', color: 'var(--accent-muted)', lineHeight: '1.8', marginTop: '1.5rem' }}>
                  When I'm not coding, I'm exploring new technologies, tinkering with side projects, or finding inspiration in the world around me.</p>
              </div>
            </motion.div>
        </section>

        {/* Skills Section */}
        <section id="skills" className="container" style={{ padding: '10vh 5vw' }}>
          <span className="section-label">01 / Expertise</span>
          <h2 className="section-title-large cinematic-text" style={{ marginBottom: '4rem' }}>TECH STACK</h2>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2rem' }}>
            {SKILLS.map((skill, i) => (
              <motion.div 
                key={skill.category}
                className="glass"
                style={{ padding: '2rem', borderRadius: '16px' }}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem', color: 'white' }}>
                  {skill.icon}
                  <h3 style={{ fontSize: '1rem', margin: 0 }}>{skill.category}</h3>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {skill.items.map(item => (
                    <span key={item} className="tag" style={{ background: 'rgba(255,255,255,0.05)', fontSize: '0.75rem' }}>{item}</span>
                  ))}
                </div>
              </motion.div>
              
            ))}
          </div>
        </section>

        {/* Experience Section */}
        <section id="experience" className="container" style={{ padding: '10vh 5vw' }}>
          <span className="section-label">02 / Journey</span>
          <h2 className="section-title-large cinematic-text" style={{ marginBottom: '4rem' }}>EXPERIENCE</h2>
          <div style={{ position: 'relative' }}>
            <div style={{ position: 'absolute', left: '0', top: '0', bottom: '0', width: '1px', background: 'var(--border)', opacity: 0.5 }} />
            <div style={{ paddingLeft: '3rem', display: 'flex', flexDirection: 'column', gap: '4rem' }}>
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                style={{ position: 'relative' }}
              >

                              <div style={{ position: 'absolute', left: '-3.35rem', top: '0.5rem', width: '12px', height: '12px', background: 'white', borderRadius: '50%' }} />
                <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Freelance Developer</h3>
                <p style={{ color: 'var(--accent-muted)', fontSize: '0.875rem', marginBottom: '1rem' }}>Outlier Ai • 2026 - Present</p>
                <p style={{ color: 'var(--accent-muted)', maxWidth: '600px' }}>Built custom web applications for various clients, emphasizing performance and user experience.</p>

                
              </motion.div>
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                style={{ position: 'relative' }}
              >
                

                <div style={{ position: 'absolute', left: '-3.35rem', top: '0.5rem', width: '12px', height: '12px', background: 'white', borderRadius: '50%' }} />
                <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Internship Experience</h3>
                <p style={{ color: 'var(--accent-muted)', fontSize: '0.875rem', marginBottom: '1rem' }}>Optifyx Technology • 2025 - 2026</p>
                <p style={{ color: 'var(--accent-muted)', maxWidth: '600px' }}>Focused on developing full-stack solutions and integrating AI services into existing workflows.</p>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Projects Section */}
        <section id="projects" className="project-section">
          <span className="section-label">03 / Selected Work</span>
          <h2 className="section-title-large cinematic-text" style={{ marginBottom: '4rem' }}>PROJECTS</h2>
          <div className="project-grid">
            {PROJECTS.map((project, i) => (
              <ProjectCard key={i} project={project} index={i} />
            ))}
          </div>
        </section>

        {/* Education & Certs */}
        <section id="education" className="container" style={{ padding: '10vh 5vw' }}>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '4rem' }}>
            <div>
              <span className="section-label">04 / Background</span>
              <h2 className="section-title-large cinematic-text" style={{ marginBottom: '4rem', fontSize: '3rem' }}>EDUCATION</h2>
              <div className="glass" style={{ padding: '2.5rem', borderRadius: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                  <GraduationCap size={24} />
                  <h3 style={{ fontSize: '1.25rem', margin: 0 }}>B.Tech in CSE</h3>
                </div>
                <p style={{ color: 'white', marginBottom: '0.5rem' }}>PSIT, Kanpur</p>
                <p style={{ color: 'var(--accent-muted)', fontSize: '0.875rem', marginBottom: '2rem' }}>2022 – 2026</p>
                <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.5rem' }}>
                  <p style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--accent-muted)', marginBottom: '1rem' }}>Relevant Coursework</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    {['DSA', 'OS', 'DBMS', 'Networks'].map(c => <span key={c} className="tag" style={{ background: 'rgba(255,255,255,0.05)' }}>{c}</span>)}
                  </div>
                </div>
              </div>
            </div>
            
            <div>
              <span className="section-label"></span>
              <h2 className="section-title-large cinematic-text" style={{ marginBottom: '4rem', fontSize: '3rem' }}>CERTIFICATIONS</h2>
              <div className="flex" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {[
                  { name: 'Software Engineering', issuer: 'GoldmanSachs' },
                  { name: 'Cyber Security', issuer: 'IIT Delhi' },
                  { name: 'Software Engineer Intern', issuer: 'HackerRank' },
                  { name: 'Cybersecurity Analyst Job Simulation', issuer: 'Tata' }
                ].map((cert, i) => (
                  <motion.div 
                    key={i}
                    className="glass"
                    style={{ padding: '1.5rem', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '1.5rem' }}
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                  >
                    <Award size={20} style={{ color: 'var(--accent-muted)' }} />
                    <div>
                      <h3 style={{ fontSize: '1rem', margin: 0 }}>{cert.name}</h3>
                      <p style={{ fontSize: '0.75rem', color: 'var(--accent-muted)' }}>{cert.issuer}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section id="contact" className="cta-section">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1 }}
          >
            <span className="section-label" style={{ marginBottom: '2rem', display: 'block' }}>READY TO START?</span>
            <h2 className="cta-title cinematic-text">
              LET'S CREATE<br/>THE FUTURE
            </h2>
            <div style={{ display: 'flex', gap: '2rem', justifyContent: 'center' }}>
              <MagneticButton variant="secondary" onClick={() => window.open('https://github.com/adityasaini21', '_blank')}>
                <Link size={18} style={{ marginRight: '10px' }} /> GitHub
              </MagneticButton>
              <MagneticButton onClick={() => window.location.href = 'mailto:adityasaini7408@gmail.com'}>
                <Mail size={18} style={{ marginRight: '10px' }} /> Contact
              </MagneticButton>
            </div>
          </motion.div>
        </section>

        {/* Footer */}
        <footer className="footer">
          <p>© 2026 ADITYA SAINI — DIGITAL CRAFTSMAN</p>
          <div style={{ display: 'flex', gap: '2.5rem' }}>
            <a href="https://x.com/aditya_sai59989" className="hover:text-white transition-colors" style={{ color: 'inherit', textDecoration: 'none' }}>TWITTER</a>
            <a href="https://www.linkedin.com/in/aditya-saini-12430a255/" className="hover:text-white transition-colors" style={{ color: 'inherit', textDecoration: 'none' }}>LINKEDIN</a>
            {/*<a href="#" className="hover:text-white transition-colors" style={{ color: 'inherit', textDecoration: 'none' }}>DRIBBBLE</a>*/}
          </div>
        </footer>
      </div>
    </>
  )
}

export default App
