"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import styles from "./HookstepHero.module.css";
import { useMouseNormalized } from "../hooks/useMouseNormalized";
import { ScrollScrubBackground } from "./ScrollScrubBackground";
import Lenis from "lenis";

import { ReactBitsFadeContent } from "./ReactBitsFadeContent";

const RobotCanvas = dynamic(() => import("./RobotCanvas").then((mod) => mod.RobotCanvas), {
  ssr: false,
  loading: () => (
    <div style={{
      width: '100%',
      height: '100%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: '#dfff00',
      fontFamily: "'GlitchGoblin', monospace",
      fontSize: '11px',
      border: '1px dashed rgba(223, 255, 0, 0.15)',
      background: 'rgba(5, 5, 5, 0.4)',
      letterSpacing: '2px',
      whiteSpace: 'nowrap'
    }}>
      BOOTING 3D SYSTEM...
    </div>
  )
});
import { gsap } from "gsap";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "./SplitText";

gsap.registerPlugin(ScrollToPlugin, ScrollTrigger);



const PROJECTS_DATA = [
  {
    id: "01",
    title: "KRISHI PREDICT.AI",
    year: "2026",
    role: "Lead Full Stack Dev",
    description: [
      "AI suitability engine predicting crop yields using NASA satellite climate & ISRIC soil telemetry.",
      "Dual-Stage ML model with Scikit-Learn classification & XGBoost regression.",
      "Decoupled Next.js frontend with containerized FastAPI backend on Hugging Face."
    ],
    tags: ["Next.js", "Python", "Telemetry"],
    tech: ["FastAPI", "React", "ML"],
    image: "/projects/krishi-predict.png",
    link: "https://krishi-ai-nu.vercel.app/",
  },
  {
    id: "02",
    title: "ARTHYA INTELLIGENCE",
    year: "2026",
    role: "AI Systems Engineer",
    description: [
      "Sovereign portfolio allocation platform driven by cooperative multi-agent LangGraph AI swarms.",
      "Validates country guidelines and aggregates FRED & World Bank indicators.",
      "Audited by Chief Red Team Risk node and verified against real-world execution friction."
    ],
    tags: ["LangChain", "Qdrant", "RAG"],
    tech: ["Python", "Next.js", "AI Agent"],
    image: "/projects/arthya-intelligence.png",
    link: "https://arthya-intelligence.vercel.app/",
  },
  {
    id: "03",
    title: "ALGORITHM VISUALIZER",
    year: "2025",
    role: "Frontend Developer",
    description: [
      "DSA learning platform with interactive visual sorting, graph, and backtracking simulations.",
      "Custom RAG AI Tutor performing semantic search on textbook databases.",
      "Provides step-by-step reasoning processes and direct academic citations."
    ],
    tags: ["React", "Algorithms", "Motion"],
    tech: ["Framer Motion", "Tailwind"],
    image: "/projects/algorithm-visualizer.png",
    link: "https://algorithmvisualizer-theta.vercel.app/",
  },
  {
    id: "04",
    title: "RASAMAYA RECIPE ENGINE",
    year: "2025",
    role: "Lead Developer",
    description: [
      "Cooking assistant integrating Spoonacular API, YouTube guides, and GPT-4o generation.",
      "Michelin-star Chef chatbot for real-time culinary advisory.",
      "Interactive portion scaling and on-the-fly dietary ingredient modifications."
    ],
    tags: ["Next.js", "GPT-4o", "Tailwind"],
    tech: ["Zustand", "Node.js"],
    image: "/projects/rasamaya.png",
    link: "https://rasamaya.vercel.app/",
  },
];

type SectionName = "hero" | "work" | "about" | "certifications" | "contact";



const BIO_LINES = [
  "$ whoami",
  "> Satyam Rathore — Computer Science & Engineering @ IIIT Tiruchirappalli",
  "$ cat about.txt",
  "> Developer specializing in Full Stack applications, Multi-Agent AI systems, and Interactive tools.",
  "> Shipped Krishi Predict.AI (agricultural ML suitability engine), Arthya Intelligence (LangGraph portfolio swarm),",
  "> Algorithm Visualizer (interactive simulator & RAG tutor), and Rasamaya (AI recipe scaling engine).",
  "$ load credentials/",
  "> Solved 750+ DSA problems across LeetCode, Codechef, and GeeksforGeeks.",
  "> Certified: ML (Udemy) // Generative & Agentic AI.",
  "$ ls interests/",
  "> full_stack  agentic_ai  algorithm_visualization  data_science  music",
];

/* Terminal Bio Subcomponent */
const TerminalBio = () => {
  const [lines, setLines] = useState<string[]>([]);

  useEffect(() => {
    let currentLine = 0;
    const interval = setInterval(() => {
      if (currentLine < BIO_LINES.length) {
        const nextLine = BIO_LINES[currentLine];
        setLines((prev) => {
          if (prev.length >= BIO_LINES.length) {
            return prev;
          }
          return [...prev, nextLine];
        });
        currentLine++;
      } else {
        clearInterval(interval);
      }
    }, 500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className={styles.terminalContainer}>
      <div className={styles.terminalHeader}>
        <div className={styles.terminalDots}>
          <span className={`${styles.termDot} ${styles.termDotRed}`} />
          <span className={`${styles.termDot} ${styles.termDotYellow}`} />
          <span className={`${styles.termDot} ${styles.termDotGreen}`} />
        </div>
        <span className={styles.terminalTitle}>bash - satyam@cybernet: ~</span>
      </div>
      <div className={styles.terminalBody}>
        {lines.map((line, idx) => (
          <div key={idx} className={line.startsWith("$") ? styles.terminalCommand : styles.terminalOutput}>
            {line}
          </div>
        ))}
        <div className={styles.terminalCursorLine}>
          $ <span className={styles.terminalCursor} />
        </div>
      </div>
    </div>
  );
};

interface TiltCardProps<T extends React.ElementType = "div"> {
  as?: T;
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  perspective?: number;
  style?: React.CSSProperties;
  onMouseEnter?: (e: React.MouseEvent<HTMLElement>) => void;
  ref?: React.Ref<HTMLElement>;
}

function TiltCard<T extends React.ElementType = "div">({
  as,
  children,
  className,
  maxTilt = 4.5,
  perspective = 1000,
  style,
  onMouseEnter,
  ref,
  ...props
}: TiltCardProps<T> & Omit<React.ComponentPropsWithoutRef<T>, "as" | "children">) {
  const Component = (as || "div") as React.ComponentType<React.HTMLAttributes<HTMLElement>>;
  const internalRef = useRef<HTMLElement>(null);
  const activeRef = (ref || internalRef) as React.RefObject<HTMLElement | null>;

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (typeof window !== "undefined" && (window.matchMedia("(pointer: coarse)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches)) {
      return;
    }
    const el = activeRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const xc = rect.width / 2;
    const yc = rect.height / 2;
    
    const angleX = -((y - yc) / yc) * maxTilt;
    const angleY = ((x - xc) / xc) * maxTilt;

    gsap.to(el, {
      rotateX: angleX,
      rotateY: angleY,
      transformPerspective: perspective,
      ease: "power2.out",
      duration: 0.3,
      overwrite: "auto"
    });
  };

  const handleMouseEnter = (e: React.MouseEvent<HTMLElement>) => {
    if (onMouseEnter) onMouseEnter(e);
  };

  const handleMouseLeave = () => {
    if (typeof window !== "undefined" && (window.matchMedia("(pointer: coarse)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches)) {
      return;
    }
    const el = activeRef.current;
    if (el) {
      gsap.to(el, {
        rotateX: 0,
        rotateY: 0,
        transformPerspective: perspective,
        ease: "power3.out",
        duration: 0.6,
        overwrite: "auto"
      });
    }
  };

  return (
    <Component
      ref={activeRef}
      className={className}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={(e: React.MouseEvent) => {
        if (props.onClick) {
          (props.onClick as React.MouseEventHandler)(e);
        }
      }}
      style={{
        transformStyle: "preserve-3d",
        willChange: "transform",
        ...style
      }}
      {...props}
    >
      {children}
    </Component>
  );
}

const ProjectCard = ({ project }: { project: typeof PROJECTS_DATA[0] }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (!imageRef.current || !cardRef.current) return;

    const anim = gsap.fromTo(
      imageRef.current,
      { y: -25 },
      { y: 25, ease: "none" }
    );

    const trigger = ScrollTrigger.create({
      trigger: cardRef.current,
      start: "top bottom",
      end: "bottom top",
      scrub: 0.5,
      animation: anim,
    });

    return () => {
      trigger.kill();
      anim.kill();
    };
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (typeof window !== "undefined" && (window.matchMedia("(pointer: coarse)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches)) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(e.clientX - rect.left);
    const y = Math.round(e.clientY - rect.top);
    setCoords({ x, y });

    const xc = rect.width / 2;
    const yc = rect.height / 2;
    // Surgical 3D tilt factor of 5.5 degrees max
    const angleX = -((y - yc) / yc) * 5.5;
    const angleY = ((x - xc) / xc) * 5.5;

    if (cardRef.current) {
      gsap.to(cardRef.current, {
        rotateX: angleX,
        rotateY: angleY,
        transformPerspective: 800,
        ease: "power2.out",
        duration: 0.3,
        overwrite: "auto"
      });
    }
  };

  const handleMouseEnter = () => {
    if (typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches) {
      return;
    }
    setHovered(true);
  };

  const handleMouseLeave = () => {
    setHovered(false);
    if (typeof window !== "undefined" && (window.matchMedia("(pointer: coarse)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches)) {
      return;
    }
    if (cardRef.current) {
      gsap.to(cardRef.current, {
        rotateX: 0,
        rotateY: 0,
        transformPerspective: 800,
        ease: "power3.out",
        duration: 0.6,
        overwrite: "auto"
      });
    }
  };

  const getAccentColor = (id: string) => {
    if (id === "01") return "#adff2f"; // lime (PYTHON)
    if (id === "02") return "#df00ff"; // magenta (AI)
    if (id === "03") return "#00f0ff"; // cyan (NEXT.JS)
    if (id === "04") return "#df00ff"; // magenta (AI)
    return "#00f0ff";
  };

  return (
    <div
      ref={cardRef}
      className={`${styles.projectCard} ${hovered ? styles.projectCardHovered : ""}`}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{
        transformStyle: "preserve-3d",
        willChange: hovered ? "transform, opacity" : undefined,
        "--accent": getAccentColor(project.id),
      } as React.CSSProperties}
    >
      <div className={styles.projectImageWrapper}>
        {project.image.startsWith("linear-gradient") ? (
          <div style={{ width: "100%", height: "100%", background: project.image }} />
        ) : (
          <Image
            ref={imageRef}
            src={project.image}
            alt={project.title}
            className={styles.projectImage}
            fill
            sizes="(max-width: 768px) 100vw, 55vw"
            priority={project.id === "01"}
            loading={project.id === "01" ? undefined : "lazy"}
          />
        )}
        <div className={styles.projectImageOverlayFade} />
        <div className={`${styles.projectScanlines} ${hovered ? styles.scanActive : ""}`} />
        <div className={styles.projectGlitchOverlay} />
        {hovered && (
          <div className={styles.projectHudOverlay}>
            <div className={styles.hudOverlayHeader}>
              <span>SEC_ID // {project.id}</span>
              <span>GRID // RAW</span>
            </div>
            <div className={styles.hudOverlayData}>
              <span>X: {coords.x}px</span>
              <span>Y: {coords.y}px</span>
            </div>
          </div>
        )}
      </div>

      <div className={styles.projectMeta}>
        <div className={styles.projectHeader}>
          <h4>{project.title}</h4>
          <span className={styles.projectYear}>{"// " + project.year}</span>
        </div>
        <p className={styles.projectRole}>{project.role}</p>
        
        <ul className={styles.projectPoints}>
          {project.description.map((point, idx) => (
            <li key={idx}>{point}</li>
          ))}
        </ul>

        <div className={styles.projectTags}>
          {project.tags.map((tag) => {
            const getTagStyles = (tag: string) => {
              const t = tag.toLowerCase();
              if (t.includes("next") || t.includes("react") || t.includes("tailwind") || t.includes("js")) {
                return {
                  borderColor: "rgba(0, 240, 255, 0.4)",
                  color: "#00f0ff",
                  backgroundColor: "rgba(0, 240, 255, 0.04)",
                  "--hover-glow": "#00f0ff",
                  "--hover-bg": "rgba(0, 240, 255, 0.12)"
                };
              }
              if (t.includes("python") || t.includes("algorithm") || t.includes("ml") || t.includes("fastapi")) {
                return {
                  borderColor: "rgba(173, 255, 47, 0.4)",
                  color: "#adff2f",
                  backgroundColor: "rgba(173, 255, 47, 0.04)",
                  "--hover-glow": "#adff2f",
                  "--hover-bg": "rgba(173, 255, 47, 0.12)"
                };
              }
              if (t.includes("telemetry") || t.includes("lang") || t.includes("qdrant") || t.includes("rag") || t.includes("motion") || t.includes("gpt")) {
                return {
                  borderColor: "rgba(191, 0, 255, 0.4)",
                  color: "#df00ff",
                  backgroundColor: "rgba(191, 0, 255, 0.04)",
                  "--hover-glow": "#df00ff",
                  "--hover-bg": "rgba(191, 0, 255, 0.12)"
                };
              }
              return {
                borderColor: "rgba(0, 255, 136, 0.4)",
                color: "#00ff88",
                backgroundColor: "rgba(0, 255, 136, 0.04)",
                "--hover-glow": "#00ff88",
                "--hover-bg": "rgba(0, 255, 136, 0.12)"
              };
            };
            return (
              <span 
                key={tag} 
                className={styles.projectTag}
                style={getTagStyles(tag) as React.CSSProperties}
              >
                {tag}
              </span>
            );
          })}
        </div>
        <a 
          href={project.link} 
          target="_blank" 
          rel="noopener noreferrer" 
          className={styles.projectLink}
        >
          OPEN PROJECT <span className={styles.arrowLink}>→</span>
        </a>
      </div>
    </div>
  );
};

type NavProps = {
  onNavigate: (section: SectionName) => void;
  activeSection: SectionName;
  globalLoading?: boolean;
};

function Nav({
  onNavigate,
  activeSection,
  globalLoading = false,
}: NavProps) {
  const getLinkClass = (sec: SectionName) => {
    return activeSection === sec ? `${styles.navLink} ${styles.navLinkActive}` : styles.navLink;
  };

  const handleLinkClick = (sec: SectionName) => {
    onNavigate(sec);
  };

  return (
    <nav className={`${styles.nav} ${globalLoading ? styles.navHidden : ""}`} aria-label="Primary">
      <div className={styles.navSurface}>
        <button
          className={styles.logoButton}
          type="button"
          onClick={() => handleLinkClick("hero")}
        >
          <span className={styles.logoMark}>SR</span>
          <span className={styles.logoText}>
            Satyam <span className={styles.logoStatusDot} />
          </span>
        </button>

        <div className={styles.navLinks} aria-label="Sections">
          <button className={getLinkClass("hero")} type="button" onClick={() => handleLinkClick("hero")}>
            HOME
          </button>
          <button className={getLinkClass("work")} type="button" onClick={() => handleLinkClick("work")}>
            WORK
          </button>
          <button className={getLinkClass("about")} type="button" onClick={() => handleLinkClick("about")}>
            ABOUT
          </button>
          <button className={getLinkClass("certifications")} type="button" onClick={() => handleLinkClick("certifications")}>
            CERTIFICATIONS
          </button>
          <button className={getLinkClass("contact")} type="button" onClick={() => handleLinkClick("contact")}>
            CONTACT
          </button>
        </div>


      </div>
    </nav>
  );
}

const AtmosphericBG = React.memo(({ loading }: { loading: boolean }) => {
  return (
    <div className={styles.videoWrapper}>
      <ScrollScrubBackground loading={loading} />
    </div>
  );
});
AtmosphericBG.displayName = "AtmosphericBG";

const ScrollProgress = () => {
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (totalScroll > 0) {
        setScrollProgress((window.scrollY / totalScroll) * 100);
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className={styles.scrollProgressBarContainer}>
      <div 
        className={styles.scrollProgressBar} 
        style={{ width: `${scrollProgress}%` }} 
      />
    </div>
  );
};



import { scrollTracker } from "../utils/scrollTracker";

interface HookstepHeroProps {
  globalLoading?: boolean;
}

const socialChannels = [
  {
    name: "GITHUB",
    username: "@satyam26092004",
    url: "https://github.com/satyam26092004",
    cta: "VIEW REPOSITORIES ↗",
    color: "#2ea44f",
    colorRgb: "46, 164, 79",
    glow: "rgba(46, 164, 79, 0.15)",
    icon: (
      <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
        <path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.464-1.11-1.464-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.577.688.479C19.138 20.164 22 16.418 22 12c0-5.523-4.477-10-10-10z"/>
      </svg>
    )
  },
  {
    name: "LINKEDIN",
    username: "satyam-rathore-0b219b398",
    url: "https://www.linkedin.com/in/satyam-rathore-0b219b398/",
    cta: "ESTABLISH CONNECT ↗",
    color: "#0077B5",
    colorRgb: "0, 119, 181",
    glow: "rgba(0, 119, 181, 0.25)",
    icon: (
      <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.8v8.37h2.8v-4.87c0-.26.05-.52.12-.7a1.16 1.16 0 0 1 1.07-.77c.76 0 1.07.58 1.07 1.42v4.92h2.8M6.5 8.37a1.37 1.37 0 0 0 1.37-1.37A1.37 1.37 0 0 0 6.5 5.63 1.37 1.37 0 0 0 5.13 7a1.37 1.37 0 0 0 1.37 1.37m1.4 10.13V10H5.1v8.5h2.8z"/>
      </svg>
    )
  },
  {
    name: "CODOLIO",
    username: "sam2609",
    url: "https://codolio.com/profile/sam2609",
    cta: "ANALYZE DEVSCORE ↗",
    color: "#00E5FF",
    colorRgb: "0, 229, 255",
    glow: "rgba(0, 229, 255, 0.25)",
    icon: (
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="16 18 22 12 16 6" />
        <polyline points="8 6 2 12 8 18" />
        <circle cx="12" cy="12" r="2.5" fill="currentColor" />
      </svg>
    )
  },
  {
    name: "LEETCODE",
    username: "SatyamRathore26",
    url: "https://leetcode.com/u/SatyamRathore26/",
    cta: "CHECK SOLVED ↗",
    color: "#FFA116",
    colorRgb: "255, 161, 22",
    glow: "rgba(255, 161, 22, 0.25)",
    icon: (
      <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
        <path d="M16.102 17.93l-2.69 2.607c-.466.451-1.211.451-1.677 0l-4.51-4.375a1.252 1.252 0 0 1 0-1.707l4.51-4.375c.466-.451 1.211-.451 1.677 0l2.69 2.607c.466.451 1.211.451 1.677 0l1.026-.995a1.252 1.252 0 0 0 0-1.707l-3.716-3.604a3.753 3.753 0 0 0-5.03 0l-7.79 7.551a3.756 3.756 0 0 0 0 5.119l7.79 7.551a3.753 3.753 0 0 0 5.03 0l3.716-3.604a1.252 1.252 0 0 0 0-1.707l-1.026-.995c-.466-.451-1.211-.451-1.677 0z"/>
      </svg>
    )
  },
  {
    name: "GEEKSFORGEEKS",
    username: "satyam_rathore",
    url: "https://www.geeksforgeeks.org/profile/satyam_rathore?tab=activity",
    cta: "CHECK EXERCISES ↗",
    color: "#2F9D27",
    colorRgb: "47, 157, 39",
    glow: "rgba(47, 157, 39, 0.25)",
    icon: (
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 3H6a2 2 0 0 0-2 2v3a2 2 0 0 1-2 2 2 2 0 0 1 2 2v3a2 2 0 0 0 2 2h2" />
        <path d="M16 3h2a2 2 0 0 1 2 2v3a2 2 0 0 0 2 2 2 2 0 0 0-2 2v3a2 2 0 0 1-2 2h-2" />
      </svg>
    )
  },
  {
    name: "EMAIL",
    username: "satyamrathoresince26092004@gmail.com",
    url: "mailto:satyamrathoresince26092004@gmail.com",
    cta: "SEND TRANSMISSION ↗",
    color: "#EA4335",
    colorRgb: "234, 67, 53",
    glow: "rgba(234, 67, 53, 0.25)",
    icon: (
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
        <polyline points="22,6 12,13 2,6" />
      </svg>
    )
  }
];

const StatCard = ({ value, label, delayOffset, index = 0 }: { value: string; label: string; delayOffset: string; index?: number }) => {
  const [displayValue, setDisplayValue] = useState(value);
  const cardRef = useRef<HTMLDivElement>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const startScramble = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    const originalLength = value.length;
    intervalRef.current = setInterval(() => {
      let scrambled = "";
      for (let i = 0; i < originalLength; i++) {
        scrambled += Math.floor(Math.random() * 10).toString();
      }
      setDisplayValue(scrambled);
    }, 40);

    timeoutRef.current = setTimeout(() => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      setDisplayValue(value);
    }, 500);
  };

  const stopScramble = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setDisplayValue(value);
  };

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;

    gsap.set(el, { opacity: 0, y: 40, rotateX: 8, rotateY: -4 });

    const anim = gsap.to(el, {
      scrollTrigger: {
        trigger: el,
        start: "top 90%",
        toggleActions: "play none none none",
      },
      opacity: 1,
      y: 0,
      rotateX: 0,
      rotateY: 0,
      duration: 0.9,
      ease: "power3.out",
      delay: index * 0.1,
      overwrite: "auto"
    });

    return () => {
      anim.kill();
      if (anim.scrollTrigger) anim.scrollTrigger.kill();
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [index]);

  return (
    <TiltCard
      ref={cardRef}
      maxTilt={3}
      className={styles.statCard}
      style={{ animationDelay: delayOffset } as React.CSSProperties}
      onMouseEnter={startScramble}
      onMouseLeave={stopScramble}
    >
      <div className={`${styles.tlBracket} tlBracket`} />
      <div className={`${styles.brBracket} brBracket`} />
      <span className={styles.statValue}>{displayValue}</span>
      <span className={styles.statLabel}>{label}</span>
    </TiltCard>
  );
};

const CertCard = ({ children, maxTilt, index = 0 }: { children: React.ReactNode; maxTilt: number; index?: number }) => {
  const [activeSheen, setActiveSheen] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseEnter = () => {
    setActiveSheen(false);
    setTimeout(() => {
      setActiveSheen(true);
    }, 10);
  };

  const handleMouseLeave = () => {
    setActiveSheen(false);
  };

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;

    gsap.set(el, { opacity: 0, y: 40, rotateX: 8, rotateY: -4 });

    const anim = gsap.to(el, {
      scrollTrigger: {
        trigger: el,
        start: "top 88%",
        toggleActions: "play none none none",
      },
      opacity: 1,
      y: 0,
      rotateX: 0,
      rotateY: 0,
      duration: 0.9,
      ease: "power3.out",
      delay: index * 0.12,
      overwrite: "auto"
    });

    return () => {
      anim.kill();
      if (anim.scrollTrigger) anim.scrollTrigger.kill();
    };
  }, [index]);

  return (
    <TiltCard
      ref={cardRef}
      maxTilt={maxTilt}
      className={`${styles.certCard} ${activeSheen ? styles.certCardActiveSheen : ""}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {children}
    </TiltCard>
  );
};

const SocialCard = ({ channel, index }: { channel: typeof socialChannels[0]; index: number }) => {
  const [laserActive, setLaserActive] = useState(true);
  const [hovered, setHovered] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseEnter = () => {
    setHovered(true);
    setLaserActive(false);
    setTimeout(() => {
      setLaserActive(true);
    }, 10);
  };

  const handleMouseLeave = () => {
    setHovered(false);
  };

  const dotDelay = `${index * 0.3}s`;

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;

    gsap.set(el, { opacity: 0, y: 40, rotateX: 8, rotateY: -4 });

    const anim = gsap.to(el, {
      scrollTrigger: {
        trigger: el,
        start: "top 92%",
        toggleActions: "play none none none",
      },
      opacity: 1,
      y: 0,
      rotateX: 0,
      rotateY: 0,
      duration: 0.9,
      ease: "back.out(1.1)",
      delay: (index % 3) * 0.08,
      overwrite: "auto"
    });

    return () => {
      anim.kill();
      if (anim.scrollTrigger) anim.scrollTrigger.kill();
    };
  }, [index]);

  return (
    <TiltCard
      ref={cardRef}
      as="a"
      href={channel.url}
      target="_blank"
      rel="noopener noreferrer"
      maxTilt={4}
      className={`${styles.socialCard} ${hovered ? styles.socialCardHovered : ""}`}
      data-color={channel.color}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{
        "--platform-color": channel.color,
        "--platform-color-rgb": channel.colorRgb,
        "--platform-glow": channel.glow
      } as React.CSSProperties}
    >
      <span 
        className={`${styles.statusDot} statusDot`} 
        style={{ animationDelay: dotDelay } as React.CSSProperties} 
      />

      {/* Corners */}
      <div className={`${styles.socialCardCorner} ${styles.cornerTL}`} />
      <div className={`${styles.socialCardCorner} ${styles.cornerTR}`} />
      <div className={`${styles.socialCardCorner} ${styles.cornerBL}`} />
      <div className={`${styles.socialCardCorner} ${styles.cornerBR}`} />
      
      {/* Scanline Sweep Laser */}
      {laserActive && (
        <div className={`${styles.socialCardLaser} ${hovered ? styles.socialCardLaserActive : ""}`} />
      )}
      
      {/* Sheen reflection */}
      <div className={styles.socialCardSheen} />

      {/* Card Header with Icon */}
      <div className={styles.socialCardHeader}>
        <span className={styles.socialIcon}>
          {channel.icon}
        </span>
        <span className={styles.socialCardLabel}>{channel.name}</span>
      </div>

      {/* sliding Username / CTA */}
      <div className={styles.socialCardValueContainer}>
        <span className={styles.socialCardValue}>{channel.username}</span>
        <span className={styles.socialCardCTA}>CONNECT →</span>
      </div>
    </TiltCard>
  );
};

export const HookstepHero: React.FC<HookstepHeroProps> = ({ globalLoading: propGlobalLoading }) => {
  const heroRef = useRef<HTMLDivElement>(null);
  const workRef = useRef<HTMLDivElement>(null);
  const aboutRef = useRef<HTMLDivElement>(null);
  const certificationsRef = useRef<HTMLDivElement>(null);
  const contactRef = useRef<HTMLDivElement>(null);
  const floatingHudRef = useRef<HTMLElement>(null);

  const globalLoading = propGlobalLoading !== undefined ? propGlobalLoading : true;
  const [activeSection, setActiveSection] = useState<SectionName>("hero");
  const activeSectionRef = useRef<SectionName>("hero");

  const { x: mouseX, y: mouseY } = useMouseNormalized(0.05);

  const handleNavigate = useCallback((sec: SectionName) => {
    let targetEl: HTMLElement | null = null;
    if (sec === "hero") targetEl = heroRef.current;
    else if (sec === "work") targetEl = workRef.current;
    else if (sec === "about") targetEl = aboutRef.current;
    else if (sec === "certifications") targetEl = certificationsRef.current;
    else if (sec === "contact") targetEl = contactRef.current;

    if (!targetEl) return;

    const globalLenis = (window as unknown as { lenis?: Lenis }).lenis;
    if (globalLenis) {
      globalLenis.scrollTo(targetEl, {
        duration: 1.5,
        immediate: false,
        onComplete: () => {
          ScrollTrigger.refresh();
        }
      });
    } else {
      gsap.to(window, {
        scrollTo: { y: targetEl, autoKill: false },
        duration: 1.5,
        ease: "power3.inOut",
        overwrite: "auto",
        onComplete: () => {
          ScrollTrigger.refresh();
        }
      });
    }
  }, []);

  useEffect(() => {
    if (typeof document !== "undefined" && document.fonts) {
      document.fonts.ready.then(() => {
        ScrollTrigger.refresh();
      });
    }
  }, []);

  useEffect(() => {
    // Light scroll handler to keep the scroll tracker updated
    const handleScroll = () => {
      scrollTracker.update();
    };
    window.addEventListener("scroll", handleScroll, { passive: true });

    const sections = [
      { ref: heroRef, name: "hero" },
      { ref: workRef, name: "work" },
      { ref: aboutRef, name: "about" },
      { ref: certificationsRef, name: "certifications" },
      { ref: contactRef, name: "contact" }
    ];

    const triggers: ScrollTrigger[] = [];

    // 1. Initial GSAP set states (immediately on mount)
    // Project Cards
    const projectCards = document.querySelectorAll(`.${styles.depthProjectCard}`);
    gsap.set(projectCards, { opacity: 0, y: 40, rotateX: 8, rotateY: -4 });

    // 2. Section ScrollTriggers (for header reveals & active states)
    sections.forEach((sec, index) => {
      const el = sec.ref.current;
      if (!el) return;

      // Keep the outer section containers perfectly stable in the document flow
      gsap.set(el, {
        opacity: 1,
        scale: 1,
        y: 0,
        filter: "blur(0px)",
        pointerEvents: "none",
        visibility: "visible"
      });

      // Initially offset and hide the inner panels to prepare for smooth reveals
      if (sec.name === "work") {
        const header = el.querySelector(`.${styles.workSectionHeader}`);
        if (header) gsap.set(header, { opacity: 0, y: 40 });
      } else {
        const panel = el.querySelector(".cyberPanelFrame");
        if (panel) {
          gsap.set(panel, {
            opacity: index === 0 ? 1 : 0,
            y: index === 0 ? 0 : 40,
            scale: index === 0 ? 1 : 0.98
          });
        }
      }

      const trigger = ScrollTrigger.create({
        trigger: el,
        start: "top 75%",
        end: "bottom 25%",
        toggleActions: "play none play none",
        onEnter: () => {
          setActiveSection(sec.name as SectionName);
          activeSectionRef.current = sec.name as SectionName;

          // Content entrance animation
          if (sec.name === "work") {
            const header = el.querySelector(`.${styles.workSectionHeader}`);
            if (header) {
              gsap.to(header, { opacity: 1, y: 0, duration: 0.8, ease: "power2.out", overwrite: "auto" });
            }
          } else {
            const panel = el.querySelector(".cyberPanelFrame");
            if (panel) {
              gsap.to(panel, { opacity: 1, y: 0, scale: 1, duration: 1.0, ease: "power2.out", overwrite: "auto" });
            }
          }
        },
        onEnterBack: () => {
          setActiveSection(sec.name as SectionName);
          activeSectionRef.current = sec.name as SectionName;

          // Content re-entrance animation (ensures visible)
          if (sec.name === "work") {
            const header = el.querySelector(`.${styles.workSectionHeader}`);
            if (header) {
              gsap.to(header, { opacity: 1, y: 0, duration: 0.8, ease: "power2.out", overwrite: "auto" });
            }
          } else {
            const panel = el.querySelector(".cyberPanelFrame");
            if (panel) {
              gsap.to(panel, { opacity: 1, y: 0, scale: 1, duration: 1.0, ease: "power2.out", overwrite: "auto" });
            }
          }
        }
      });

      triggers.push(trigger);
    });

    // 3. Card-specific ScrollTriggers (individual reveals)
    projectCards.forEach((card) => {
      const anim = gsap.to(card, {
        scrollTrigger: {
          trigger: card,
          start: "top 85%",
          toggleActions: "play none none none",
        },
        opacity: 1,
        y: 0,
        rotateX: 0,
        rotateY: 0,
        duration: 0.9,
        ease: "power3.out",
        overwrite: "auto"
      });
      if (anim.scrollTrigger) triggers.push(anim.scrollTrigger);
    });

    // Floating HUD scrub fading
    if (floatingHudRef.current && heroRef.current) {
      const hudTrigger = ScrollTrigger.create({
        trigger: heroRef.current,
        start: "top top",
        end: "bottom top",
        scrub: true,
        onUpdate: (self) => {
          const progress = self.progress;
          const opacity = Math.max(0, 1 - progress * 3.2);
          const transformY = progress * -28;
          if (floatingHudRef.current) {
            floatingHudRef.current.style.opacity = opacity.toString();
            floatingHudRef.current.style.transform = `translate3d(0, ${transformY}px, 0)`;
          }
        }
      });
      triggers.push(hudTrigger);
    }

    return () => {
      window.removeEventListener("scroll", handleScroll);
      triggers.forEach(t => t.kill());
    };
  }, []);

  return (
    <div className={styles.container}>
      <ScrollProgress />
      <div className={styles.fixedViewport}>
        <AtmosphericBG loading={globalLoading} />
      </div>

      <Nav
        onNavigate={handleNavigate}
        activeSection={activeSection}
        globalLoading={globalLoading}
      />

      <main className={styles.layout}>
          {/* Section 1: Hero */}
          <section ref={heroRef} className={styles.heroSection} aria-labelledby="hero-title">

            {/* Inner row container — bypasses all heroSection CSS conflicts */}
            <div
              className={styles.heroInnerRow}
              style={{
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                width: '100%',
                minHeight: '100vh',
                paddingTop: '80px',
                transform: 'translateY(-150px)',
                gap: '0px',
                position: 'relative',
                zIndex: 10,
                pointerEvents: 'none',
                overflow: 'visible',
              }}
            >
              {/* Left: Name Card */}
              <div style={{ width: '50%', maxWidth: '600px', pointerEvents: 'auto', zIndex: 10, flexShrink: 0, transform: 'translateY(-35px)' }}>
                <ReactBitsFadeContent className={`${styles.cyberPanelFrame} cyberPanelFrame`} blur duration={0.7} mouseX={mouseX} mouseY={mouseY}>

                  <h1 id="hero-title" className={styles.glitchTitle}>
                    <SplitText text="SATYAM" startDelay={0.3} delay={45} duration={0.9} />{" "}
                    <span className={styles.surnameAccent}>
                      <SplitText text="RATHORE" startDelay={0.6} delay={45} duration={0.9} />
                    </span>
                  </h1>

                  
                  <div className={styles.ctaRow}>
                    <button
                      className={`${styles.cyberBtn} ${styles.btnCyan}`}
                      type="button"
                      onClick={() => handleNavigate("work")}
                    >
                      VIEW WORK
                    </button>
                    <button
                      className={`${styles.cyberBtn} ${styles.btnPink}`}
                      type="button"
                      onClick={() => handleNavigate("contact")}
                    >
                      CONTACT
                    </button>
                  </div>

                  <div className={styles.scrollDownIndicator}>
                    SCROLL DOWN ↓
                  </div>
                </ReactBitsFadeContent>
              </div>

              {/* Right: 3D Robot — locked beside name card */}
              <div
                style={{
                  width: '55%',
                  height: 'auto',
                  minHeight: '620px',
                  aspectRatio: '1 / 1.1',
                  position: 'relative',
                  pointerEvents: 'auto',
                  zIndex: 5,
                  flexShrink: 0,
                  marginTop: '1vh',
                  overflow: 'visible',
                }}
              >
                {!globalLoading && (
                  <RobotCanvas mouseX={mouseX} mouseY={mouseY} />
                )}
              </div>

            </div>
          </section>

          {/* Section 2: Project Gallery — Individual Depth Cards */}
          <section ref={workRef} className={styles.workSection} style={{ marginTop: '-350px', position: 'relative', zIndex: 12 }} aria-labelledby="work-title">
            <div className={styles.workSectionHeader}>
              <div className={styles.panelEyebrow}>
                <SplitText text="02 / PROJECT GALLERY" />
              </div>
              <h2 id="work-title" className={styles.sectionHeading}>
                <SplitText text="ARCHIVE // SELECTS" delay={35} duration={0.8} />
              </h2>
            </div>
            <div className={styles.projectsDepthContainer}>
              {PROJECTS_DATA.map((proj) => (
                <div key={proj.id} className={styles.depthProjectCard}>
                  <ProjectCard project={proj} />
                </div>
              ))}
            </div>
          </section>

          {/* Section 3: About / Identity */}
          <section ref={aboutRef} className={styles.aboutSection} aria-labelledby="about-title">
            <ReactBitsFadeContent className={`${styles.cyberPanelFrame} cyberPanelFrame`} blur y={24} duration={0.7} mouseX={mouseX} mouseY={mouseY}>
              <div className={styles.panelEyebrow}>
                <SplitText text="03 / IDENTITY" />
              </div>
              <h2 id="about-title" className={styles.sectionHeading}>
                <SplitText text="CORE // AGENT" delay={35} duration={0.8} />
              </h2>
              
              <div className={styles.aboutSplit}>
                <div className={styles.bioWrapper}>
                  <TerminalBio />
                  
                  <div className={styles.statRow}>
                    <StatCard value="750+" label="DSA SOLVED" delayOffset="0s" index={0} />
                    <StatCard value="3+" label="CORE ARCHIVES" delayOffset="1.3s" index={1} />
                    <StatCard value="IIIT" label="TIRUCHIRAPPALLI" delayOffset="2.6s" index={2} />
                  </div>
                </div>
              </div>
            </ReactBitsFadeContent>
          </section>

          {/* Section 4: Certifications */}
          <section ref={certificationsRef} className={styles.certsSection} aria-labelledby="certs-title">
            <ReactBitsFadeContent className={`${styles.cyberPanelFrame} cyberPanelFrame`} blur y={24} duration={0.7} mouseX={mouseX} mouseY={mouseY}>
              <div className={styles.panelEyebrow}>
                <SplitText text="04 / CREDENTIALS" />
              </div>
              <h2 id="certs-title" className={styles.certsTitle}>
                <SplitText text="VERIFIED // CERTIFICATIONS" delay={30} duration={0.8} />
              </h2>

              <div className={styles.certsGrid}>
                {/* Certificate 1: Data Science (Landscape) */}
                <CertCard maxTilt={3.5} index={0}>
                  <div className={styles.certImageContainer}>
                    <Image 
                      src="/certificates/udemy-data-science.png" 
                      alt="Udemy Data Science, ML, DL, NLP Bootcamp Certificate" 
                      className={styles.certImage}
                      fill
                      sizes="400px"
                      loading="lazy"
                    />
                    <div className={styles.certScanlines} />
                    <div className={styles.certVignette} />
                    <div className={styles.certScanner} />
                  </div>
                  <div className={styles.certInfo}>
                    <div>
                      <span className={styles.certProvider}>UDEMY // CREDENTIAL</span>
                    </div>
                    <h3 className={styles.certName}>Complete Data Science, Machine Learning, DL, NLP Bootcamp</h3>
                    <p className={styles.certInstructors}>
                      Instructors: <strong>Krish Naik, KRISHAI Technologies Private Limited</strong>
                    </p>
                    <div className={styles.certMetaGrid}>
                      <div className={styles.certMetaItem}>
                        <span className={styles.certMetaLabel}>ISSUED DATE</span>
                        <span className={styles.certMetaValue}>June 17, 2026</span>
                      </div>
                      <div className={styles.certMetaItem}>
                        <span className={styles.certMetaLabel}>DURATION</span>
                        <span className={styles.certMetaValue}>99 Total Hours</span>
                      </div>
                      <div className={styles.certMetaItem}>
                        <span className={styles.certMetaLabel}>VERIFICATION ID</span>
                        <span className={styles.certMetaValue}>UC-0bb39b03-0671-4df8-be29-5a81ba42059a</span>
                      </div>
                    </div>
                    <div className={styles.certActions}>
                      <a 
                        href="https://ude.my/UC-0bb39b03-0671-4df8-be29-5a81ba42059a" 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className={styles.certVerifyBtn}
                      >
                        VERIFY CREDENTIAL →
                      </a>
                    </div>
                  </div>
                </CertCard>

                {/* Certificate 2: Generative & Agentic AI (Landscape) */}
                <CertCard maxTilt={3.5} index={1}>
                  <div className={styles.certImageContainer}>
                    <Image 
                      src="/certificates/udemy-generative-ai.png" 
                      alt="Udemy Full Stack Generative and Agentic AI with Python Certificate" 
                      className={styles.certImage}
                      fill
                      sizes="400px"
                      loading="lazy"
                    />
                    <div className={styles.certScanlines} />
                    <div className={styles.certVignette} />
                    <div className={styles.certScanner} />
                  </div>
                  <div className={styles.certInfo}>
                    <div>
                      <span className={styles.certProvider}>UDEMY // CREDENTIAL</span>
                    </div>
                    <h3 className={styles.certName}>Full Stack Generative and Agentic AI with Python</h3>
                    <p className={styles.certInstructors}>
                      Instructors: <strong>Hitesh Choudhary, Piyush Garg</strong>
                    </p>
                    <div className={styles.certMetaGrid}>
                      <div className={styles.certMetaItem}>
                        <span className={styles.certMetaLabel}>ISSUED DATE</span>
                        <span className={styles.certMetaValue}>March 19, 2026</span>
                      </div>
                      <div className={styles.certMetaItem}>
                        <span className={styles.certMetaLabel}>DURATION</span>
                        <span className={styles.certMetaValue}>32.5 Total Hours</span>
                      </div>
                      <div className={styles.certMetaItem}>
                        <span className={styles.certMetaLabel}>VERIFICATION ID</span>
                        <span className={styles.certMetaValue}>UC-664b22b2-f22c-4cbe-a89f-fd170469dae7</span>
                      </div>
                    </div>
                    <div className={styles.certActions}>
                      <a 
                        href="https://ude.my/UC-664b22b2-f22c-4cbe-a89f-fd170469dae7" 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className={styles.certVerifyBtn}
                      >
                        VERIFY CREDENTIAL →
                      </a>
                    </div>
                  </div>
                </CertCard>
              </div>
            </ReactBitsFadeContent>
          </section>

          {/* Section 5: Contact / Transmission Channels */}
          <section ref={contactRef} className={styles.contactSection} aria-labelledby="contact-title">
            <ReactBitsFadeContent className={`${styles.cyberPanelFrame} cyberPanelFrame`} blur y={24} duration={0.7} mouseX={mouseX} mouseY={mouseY}>
              <div className={styles.sectionHeaderContainer}>
                <div className={styles.subtleEyebrow}>
                  <SplitText text="[CHANNELS // 05]" />
                </div>
                <h2 id="contact-title" className={`${styles.sectionHeading} ${styles.contactHeading}`}>
                  <SplitText text="// OPEN A CHANNEL" delay={35} duration={0.8} />
                </h2>
                <div className={styles.sectionSubtitle}>
                  <SplitText text="INITIATE CONTACT // ESTABLISH SECURE LINK" splitType="words" delay={60} duration={0.8} />
                </div>
              </div>

              <div className={styles.socialsGrid}>
                {socialChannels.map((channel, idx) => (
                  <SocialCard key={idx} channel={channel} index={idx} />
                ))}
              </div>
            </ReactBitsFadeContent>
          </section>
        </main>

        <footer className={styles.footerBar}>
          <div className={styles.corner}>
            <span className={styles.cornerMark}>N</span>
            SATYAM RATHORE // CYBER_GRID_NODE
          </div>
          <div className={styles.fps}>
            <span className={styles.fpsLabel}>SYS_STATUS</span>
            <span className={styles.fpsValue}>OPTIMAL</span>
          </div>
        </footer>
    </div>
  );
};

export default HookstepHero;
