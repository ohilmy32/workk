import React, { useState, useEffect, useRef } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from 'react-router-dom';
import logoImg from './logo.png';

const customStyles = {
  root: {
    '--bg-color': '#111111',
    '--text-main': '#ffffff',
    '--text-muted': '#888888',
    '--border-color': 'rgba(255, 255, 255, 0.2)',
    '--accent-color': '#ffffff',
  },
  body: {
    backgroundColor: '#111111',
    color: '#ffffff',
    fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
    overflowX: 'hidden',
    lineHeight: '1.4',
    WebkitFontSmoothing: 'antialiased',
  },
  logo: {
    fontSize: '2rem',
    fontWeight: '400',
    letterSpacing: '-0.04em',
  },
  heroTitle: {
    fontSize: 'clamp(4rem, 12vw, 11rem)',
    lineHeight: '0.9',
    marginBottom: '2rem',
    fontWeight: '400',
    letterSpacing: '-0.02em',
    mixBlendMode: 'exclusion',
  },
  heroSub: {
    fontSize: '1.5rem',
    maxWidth: '600px',
    color: '#ccc',
    marginBottom: '3rem',
    fontWeight: '300',
    mixBlendMode: 'exclusion',
  },
  label: {
    fontSize: '0.7rem',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    color: '#ffffff',
    marginBottom: '0.5rem',
    display: 'block',
  },
  btnPill: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '0.8rem 1.8rem',
    border: '1px solid #ffffff',
    borderRadius: '999px',
    background: 'transparent',
    color: '#ffffff',
    textDecoration: 'none',
    fontSize: '0.85rem',
    textTransform: 'uppercase',
    transition: 'all 0.3s ease',
    cursor: 'pointer',
  },
  linkSmall: {
    fontSize: '0.75rem',
    textTransform: 'uppercase',
    color: '#ffffff',
    textDecoration: 'none',
    border: '1px solid #ffffff',
    padding: '4px 12px',
    borderRadius: '12px',
    display: 'inline-flex',
    alignItems: 'center',
    transition: 'border-color 0.3s',
    cursor: 'pointer',
    backgroundColor: '#000000',
  },
  bigCopy: {
    gridColumn: '5 / span 8',
    fontSize: '2.5rem',
    lineHeight: '1.2',
    fontWeight: '400',
  },
  statDesc: {
    fontSize: '1.25rem',
    lineHeight: '1.3',
    color: '#ddd',
  },
  circleButton: {
    width: '200px',
    height: '200px',
    border: '1px solid rgba(255,255,255,0.8)',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    color: 'white',
    fontSize: '0.8rem',
    textTransform: 'uppercase',
    cursor: 'pointer',
    transition: 'transform 0.3s, background 0.3s',
    zIndex: 10,
    backdropFilter: 'blur(4px)',
    background: 'transparent',
  },
};

const bayerMatrix = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

function getThreshold(x, y) {
  return (bayerMatrix[y % 4][x % 4] / 16) - 0.5;
}

const DitherCanvas = () => {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const timeRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let width, height;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };

    window.addEventListener('resize', resize);
    resize();

    const draw = () => {
      ctx.fillStyle = '#111111';
      ctx.fillRect(0, 0, width, height);

      const gridSize = 6;
      const cols = Math.ceil(width / gridSize);
      const rows = Math.ceil(height / gridSize);

      const waveCenterY = rows / 2;
      const waveAmplitude = rows / 4;
      const frequency = 0.05;
      const speed = 0.02;

      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const wave1 = Math.sin(x * frequency + timeRef.current) * waveAmplitude;
          const wave2 = Math.cos(x * frequency * 0.5 - timeRef.current) * (waveAmplitude * 0.5);
          const combinedWave = wave1 + wave2;
          const distFromWave = Math.abs(y - (waveCenterY + combinedWave));
          let intensity = Math.max(0, 1 - (distFromWave / 15));
          intensity += (Math.random() - 0.5) * 0.1;
          const threshold = getThreshold(x, y);
          if (intensity + threshold > 0.5) {
            ctx.fillStyle = '#333333';
            ctx.fillRect(x * gridSize, y * gridSize, gridSize - 1, gridSize - 1);
          }
        }
      }

      timeRef.current += speed;
      animRef.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener('resize', resize);
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: 1,
        opacity: 0.4,
      }}
    />
  );
};

const Header = () => {
  const [hoveredBtn, setHoveredBtn] = useState(null);
  const [scrollY, setScrollY] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const opacity = Math.max(0, 1 - scrollY / 300);

  const getButtonStyle = (name) => ({
    ...customStyles.btnPill,
    background: hoveredBtn === name ? '#ffffff' : 'transparent',
    color: hoveredBtn === name ? '#111111' : '#ffffff',
  });

  const navLinks = [
    { label: 'About', to: '/about' },
    { label: 'Pillars', to: '/pillars' },
    { label: 'Events', to: '/events' },
    { label: 'Apply', to: '/apply' },
  ];

  return (
    <>
      <header
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          padding: isMobile ? '1rem' : '2rem',
          zIndex: 100,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mixBlendMode: menuOpen ? 'normal' : 'exclusion',
          opacity: menuOpen ? 1 : opacity,
          pointerEvents: (opacity === 0 && !menuOpen) ? 'none' : 'auto',
          transition: 'opacity 0.2s ease',
        }}
      >
        <Link to="/" onClick={() => { window.scrollTo(0, 0); setMenuOpen(false); }}>
          <img src={logoImg} alt="Meridian" style={{ height: isMobile ? '130px' : '260px', objectFit: 'contain', position: 'absolute', left: '0', top: isMobile ? '40%' : '50%', transform: 'translateY(-50%)', mixBlendMode: 'lighten' }} />
        </Link>

        {isMobile ? (
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              zIndex: 101,
              padding: '8px',
              marginLeft: 'auto',
            }}
          >
            <div style={{ width: '24px', display: 'flex', flexDirection: 'column', gap: menuOpen ? '0' : '6px', alignItems: 'flex-end' }}>
              <span style={{
                display: 'block',
                width: '24px',
                height: '2px',
                backgroundColor: '#fff',
                transition: 'all 0.3s',
                transform: menuOpen ? 'rotate(45deg) translateY(1px)' : 'none',
              }} />
              {!menuOpen && <span style={{
                display: 'block',
                width: '18px',
                height: '2px',
                backgroundColor: '#fff',
              }} />}
              <span style={{
                display: 'block',
                width: '24px',
                height: '2px',
                backgroundColor: '#fff',
                transition: 'all 0.3s',
                transform: menuOpen ? 'rotate(-45deg) translateY(-1px)' : 'none',
              }} />
            </div>
          </button>
        ) : (
          <nav style={{ display: 'flex', gap: '1rem', marginLeft: 'auto' }}>
            {navLinks.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                style={{
                  ...getButtonStyle(item.label),
                  textDecoration: 'none',
                }}
                onMouseEnter={() => setHoveredBtn(item.label)}
                onMouseLeave={() => setHoveredBtn(null)}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        )}
      </header>

      {/* Mobile menu overlay */}
      {isMobile && menuOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 99,
            backgroundColor: 'rgba(0,0,0,0.95)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '2rem',
          }}
        >
          {navLinks.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              onClick={() => setMenuOpen(false)}
              style={{
                color: '#ffffff',
                textDecoration: 'none',
                fontSize: '1.5rem',
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                fontWeight: '300',
              }}
            >
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </>
  );
};

const LabelText = ({ children, style }) => (
  <span style={{ ...customStyles.label, ...style }}>
    {children}
  </span>
);

const LinkSmall = ({ children, style, onClick }) => {
  const [hovered, setHovered] = useState(false);
  return (
    <button
      type="button"
      style={{
        ...customStyles.linkSmall,
        borderColor: hovered ? '#ffffff' : '#888888',
        fontFamily: 'inherit',
        ...style,
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => { if (onClick) onClick(); }}
    >
      {children}
    </button>
  );
};

const HeroSection = () => (
  <section
    style={{
      position: 'relative',
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      paddingTop: window.innerWidth <= 768 ? '100px' : '140px',
      overflow: 'hidden',
    }}
  >
    <DitherCanvas />
    <div
      style={{
        maxWidth: '1400px',
        margin: '0 auto',
        padding: '0 2rem',
        position: 'relative',
        zIndex: 2,
        width: '100%',
      }}
    >
      <h1 style={customStyles.heroTitle}>
        ACTION<br />NOT<br />WORDS
      </h1>
      <p style={customStyles.heroSub}>
        Uniting the most accomplished Muslim leaders across technology, finance, media, policy, and the arts to solve the hardest problems facing our community.
      </p>
    </div>
  </section>
);

const FeatureStrip = () => {
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [activeSlide, setActiveSlide] = useState(0);

  const initiatives = [
    { label: 'Family Dinners', desc: 'Intimate, invitation-only gatherings of 30 leaders across industries, focused on solving a real problem.' },
    { label: 'Industry Guilds', desc: 'Sector-specific communities where Muslim professionals find peers, share knowledge, and build across organizational lines.' },
    { label: 'Mentorship', desc: 'Pairing emerging talent with established leaders to build a pipeline of next-generation Muslim excellence.' },
  ];

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (!isMobile) return;
    const interval = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % initiatives.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [isMobile, initiatives.length]);

  return (
    <section
      style={{
        padding: isMobile ? '3rem 0' : '4rem 0',
        backgroundColor: '#111111',
        position: 'relative',
        zIndex: 5,
        borderTop: '1px solid rgba(255, 255, 255, 0.2)',
      }}
    >
      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '0 2rem' }}>
        {isMobile ? (
          <div>
            <LabelText style={{ marginBottom: '1.5rem' }}>Our Initiatives</LabelText>
            <div style={{ overflow: 'hidden', position: 'relative', minHeight: '120px' }}>
              {initiatives.map((item, i) => (
                <div
                  key={i}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    opacity: activeSlide === i ? 1 : 0,
                    transition: 'opacity 0.5s ease',
                  }}
                >
                  <LabelText>{item.label}</LabelText>
                  <p style={customStyles.statDesc}>{item.desc}</p>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: '8px', marginTop: '1.5rem' }}>
              {initiatives.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActiveSlide(i)}
                  style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    border: 'none',
                    background: activeSlide === i ? '#fff' : 'rgba(255,255,255,0.3)',
                    cursor: 'pointer',
                    padding: 0,
                    transition: 'background 0.3s',
                  }}
                />
              ))}
            </div>
          </div>
        ) : (
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
            }}
          >
            <div style={{ flex: 1, paddingRight: '2rem', borderRight: '1px solid rgba(255, 255, 255, 0.2)' }}>
              <LabelText>Family Dinners</LabelText>
              <p style={customStyles.statDesc}>Intimate, invitation-only gatherings of 30 leaders across industries, focused on solving a real problem.</p>
            </div>
            <div style={{ flex: 1, paddingLeft: '2rem', paddingRight: '2rem', borderRight: '1px solid rgba(255, 255, 255, 0.2)' }}>
              <LabelText>Industry Guilds</LabelText>
              <p style={customStyles.statDesc}>Sector-specific communities where Muslim professionals find peers, share knowledge, and build across organizational lines.</p>
            </div>
            <div style={{ flex: 1, paddingLeft: '2rem' }}>
              <LabelText>Mentorship</LabelText>
              <p style={customStyles.statDesc}>Pairing emerging talent with established leaders to build a pipeline of next-generation Muslim excellence.</p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

const BigTextSection = () => {
  const [h1Hovered, setH1Hovered] = useState(false);
  const [h2Hovered, setH2Hovered] = useState(false);
  const [h3Hovered, setH3Hovered] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const highlightStyle = (hovered) => ({
    color: hovered ? '#fff' : '#666',
    transition: 'color 0.3s',
    cursor: 'default',
  });

  return (
    <section
      style={{
        padding: '8rem 0',
        backgroundColor: '#111111',
        position: 'relative',
        zIndex: 5,
        borderTop: '1px solid rgba(255, 255, 255, 0.2)',
      }}
    >
      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '0 2rem' }}>
        <LabelText>Our Mission</LabelText>
        <div
          style={{
            marginTop: '1.5rem',
          }}
        >
          <div style={{ fontSize: isMobile ? '1.5rem' : '2.5rem', lineHeight: '1.2', fontWeight: '400', maxWidth: isMobile ? '100%' : '70%', marginLeft: isMobile ? '0' : 'auto' }}>
            Meridian exists to serve as a{' '}
            <span
              style={highlightStyle(h1Hovered)}
              onMouseEnter={() => setH1Hovered(true)}
              onMouseLeave={() => setH1Hovered(false)}
            >
              force for good
            </span>{' '}
            — empowering Muslim communities at home and abroad, not through advocacy alone, but through{' '}
            <span
              style={highlightStyle(h2Hovered)}
              onMouseEnter={() => setH2Hovered(true)}
              onMouseLeave={() => setH2Hovered(false)}
            >
              action, capital, and connection
            </span>
            . We invest in the ventures that matter, build the talent pipeline that's missing, and create{' '}
            <span
              style={highlightStyle(h3Hovered)}
              onMouseEnter={() => setH3Hovered(true)}
              onMouseLeave={() => setH3Hovered(false)}
            >
              lasting impact
            </span>{' '}
            across every discipline.
            <br />
            <br />
            <Link to="/mission" style={{ ...customStyles.linkSmall, marginTop: '1rem', textDecoration: 'none' }}>LEARN MORE &#x2295;</Link>
          </div>
        </div>
      </div>
    </section>
  );
};

const PillarsSection = () => {
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [activeSlide, setActiveSlide] = useState(0);

  const pillars = [
    {
      title: 'Technology',
      desc: 'Building and backing the platforms that shape how the world connects, learns, and grows.',
    },
    {
      title: 'Finance',
      desc: 'Deploying capital with conviction into ventures and funds that align with our values.',
    },
    {
      title: 'Media & Arts',
      desc: 'Shaping narrative and culture through storytelling, design, and creative leadership.',
    },
    {
      title: 'Policy',
      desc: 'Influencing the systems and structures that govern opportunity and justice.',
    },
  ];

  const mobilePillars = [
    ...pillars,
    {
      title: 'Healthcare',
      desc: 'Advancing patient care, medical research, and health equity through leadership and innovation.',
    },
  ];

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (!isMobile) return;
    const interval = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % mobilePillars.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [isMobile, mobilePillars.length]);

  return (
    <section
      style={{
        padding: isMobile ? '4rem 0' : '8rem 0',
        backgroundColor: '#111111',
        position: 'relative',
        zIndex: 5,
        borderTop: '1px solid rgba(255, 255, 255, 0.2)',
        backgroundImage:
          'linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)',
        backgroundSize: '80px 80px',
      }}
    >
      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '0 2rem' }}>
        <LabelText>Industries</LabelText>
        {!isMobile && (
          <h2 style={{ fontSize: '3rem', fontWeight: '400', letterSpacing: '-0.02em', marginBottom: '4rem', marginTop: '1rem' }}>
            Where We Operate
          </h2>
        )}
        {isMobile ? (
          <div>
            <div style={{ overflow: 'hidden', position: 'relative', minHeight: '120px' }}>
              {mobilePillars.map((pillar, i) => (
                <div
                  key={i}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    opacity: activeSlide === i ? 1 : 0,
                    transition: 'opacity 0.5s ease',
                  }}
                >
                  <h3 style={{ fontSize: '1.5rem', fontWeight: '400', marginBottom: '1rem', letterSpacing: '-0.02em' }}>
                    {pillar.title}
                  </h3>
                  <p style={{ color: '#888', fontSize: '0.95rem', lineHeight: '1.5' }}>
                    {pillar.desc}
                  </p>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: '8px', marginTop: '1.5rem' }}>
              {mobilePillars.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActiveSlide(i)}
                  style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    border: 'none',
                    background: activeSlide === i ? '#fff' : 'rgba(255,255,255,0.3)',
                    cursor: 'pointer',
                    padding: 0,
                    transition: 'background 0.3s',
                  }}
                />
              ))}
            </div>
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              gap: '2rem',
            }}
          >
            {pillars.map((pillar) => (
              <PillarCard key={pillar.title} pillar={pillar} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

const PillarCard = ({ pillar }) => {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      style={{
        border: '1px solid rgba(255,255,255,0.2)',
        padding: '2rem',
        transition: 'border-color 0.3s, background 0.3s',
        borderColor: hovered ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.2)',
        background: hovered ? 'rgba(255,255,255,0.03)' : '#111111',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <h3 style={{ fontSize: '1.5rem', fontWeight: '400', marginBottom: '1rem', letterSpacing: '-0.02em' }}>
        {pillar.title}
      </h3>
      <p style={{ color: '#888', fontSize: '0.95rem', lineHeight: '1.5' }}>
        {pillar.desc}
      </p>
    </div>
  );
};

const GlobeIcon = ({ size = 200, hovered }) => {
  const r = size / 2 - 2;
  const cx = size / 2;
  const cy = size / 2;
  const strokeColor = hovered ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.25)';
  const dashArray = '3,6';
  const [rotation, setRotation] = useState(0);
  const speedRef = useRef(0.3); // degrees per frame

  useEffect(() => {
    speedRef.current = hovered ? 1.2 : 0.3;
  }, [hovered]);

  useEffect(() => {
    let animId;
    const animate = () => {
      setRotation(prev => (prev + speedRef.current) % 360);
      animId = requestAnimationFrame(animate);
    };
    animId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animId);
  }, []);

  const numMeridians = 6;
  const rotRad = (rotation * Math.PI) / 180;

  // Latitude lines (static)
  const latLines = [-0.6, -0.3, 0, 0.3, 0.6].map((frac) => {
    const ly = cy + frac * r;
    const lx = Math.sqrt(r * r - (ly - cy) * (ly - cy));
    return `M ${cx - lx},${ly} A ${lx},${Math.abs(frac) * 15 + 8} 0 0,${frac >= 0 ? 1 : 0} ${cx + lx},${ly}`;
  });

  // Compute animated longitude ellipses
  const meridians = [];
  for (let i = 0; i < numMeridians; i++) {
    const baseAngle = (i / numMeridians) * Math.PI;
    const angle = baseAngle + rotRad;
    const rxFactor = Math.cos(angle);
    meridians.push(rxFactor);
  }

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ position: 'absolute', top: 0, left: 0 }}>
      {/* Outer circle */}
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={strokeColor} strokeWidth="1" />

      {/* Latitude lines */}
      {latLines.map((d, i) => (
        <path key={`lat-${i}`} d={d} fill="none" stroke={strokeColor} strokeWidth="0.7" strokeDasharray={dashArray} />
      ))}

      {/* Horizontal center line */}
      <line x1={cx - r} y1={cy} x2={cx + r} y2={cy} stroke={strokeColor} strokeWidth="0.7" strokeDasharray={dashArray} />

      {/* Animated longitude meridians */}
      {meridians.map((rxFactor, i) => (
        <ellipse
          key={`lon-${i}`}
          cx={cx}
          cy={cy}
          rx={Math.abs(rxFactor) * r}
          ry={r}
          fill="none"
          stroke={strokeColor}
          strokeWidth="0.7"
          strokeDasharray={dashArray}
        />
      ))}
    </svg>
  );
};

const SectionStarfield = () => {
  const canvasRef = useRef(null);
  const animRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const parent = canvas.parentElement;
    let width, height;
    const stars = [];
    const shootingStars = [];
    let lastShootTime = 0;
    const shootInterval = 5000;

    const resize = () => {
      width = parent.offsetWidth;
      height = parent.offsetHeight;
      canvas.width = width;
      canvas.height = height;
    };

    const createStars = () => {
      stars.length = 0;
      const count = 150;
      for (let i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          size: Math.random() * 1.5 + 0.3,
          baseOpacity: Math.random() * 0.6 + 0.2,
          twinkleSpeed: Math.random() * 0.02 + 0.005,
          twinkleOffset: Math.random() * Math.PI * 2,
          color: Math.random() > 0.85
            ? 'rgba(180, 180, 255,'
            : Math.random() > 0.7
              ? 'rgba(255, 220, 180,'
              : 'rgba(255, 255, 255,',
        });
      }
    };

    const spawnShootingStar = (now) => {
      shootingStars.push({
        x: Math.random() * width * 0.8,
        y: Math.random() * height * 0.4,
        angle: Math.PI / 6 + Math.random() * Math.PI / 6,
        speed: 8 + Math.random() * 6,
        length: 80 + Math.random() * 60,
        opacity: 1,
        life: 0,
        maxLife: 60 + Math.random() * 30,
      });
      lastShootTime = now;
    };

    window.addEventListener('resize', () => { resize(); createStars(); });
    resize();
    createStars();

    let time = 0;
    const draw = () => {
      const now = performance.now();
      ctx.fillStyle = '#0a0a0f';
      ctx.fillRect(0, 0, width, height);

      const gradient = ctx.createRadialGradient(width * 0.5, height * 0.4, 0, width * 0.5, height * 0.4, width * 0.6);
      gradient.addColorStop(0, 'rgba(30, 25, 50, 0.15)');
      gradient.addColorStop(0.5, 'rgba(20, 18, 35, 0.08)');
      gradient.addColorStop(1, 'rgba(10, 10, 15, 0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      stars.forEach((star) => {
        const twinkle = Math.sin(time * star.twinkleSpeed * 60 + star.twinkleOffset);
        const opacity = Math.max(0.05, Math.min(1, star.baseOpacity + twinkle * 0.3));
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fillStyle = star.color + opacity + ')';
        ctx.fill();
        if (star.size > 1 && opacity > 0.5) {
          ctx.beginPath();
          ctx.arc(star.x, star.y, star.size * 3, 0, Math.PI * 2);
          ctx.fillStyle = star.color + (opacity * 0.1) + ')';
          ctx.fill();
        }
      });

      if (now - lastShootTime > shootInterval) spawnShootingStar(now);

      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const s = shootingStars[i];
        s.life++;
        s.x += Math.cos(s.angle) * s.speed;
        s.y += Math.sin(s.angle) * s.speed;
        s.opacity = 1 - s.life / s.maxLife;
        if (s.life >= s.maxLife) { shootingStars.splice(i, 1); continue; }
        const tailX = s.x - Math.cos(s.angle) * s.length * s.opacity;
        const tailY = s.y - Math.sin(s.angle) * s.length * s.opacity;
        const grad = ctx.createLinearGradient(tailX, tailY, s.x, s.y);
        grad.addColorStop(0, 'rgba(255,255,255,0)');
        grad.addColorStop(0.7, `rgba(255,255,255,${s.opacity * 0.4})`);
        grad.addColorStop(1, `rgba(255,255,255,${s.opacity * 0.9})`);
        ctx.beginPath(); ctx.moveTo(tailX, tailY); ctx.lineTo(s.x, s.y);
        ctx.strokeStyle = grad; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.beginPath(); ctx.arc(s.x, s.y, 1.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${s.opacity})`; ctx.fill();
        ctx.beginPath(); ctx.arc(s.x, s.y, 4, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(200,210,255,${s.opacity * 0.15})`; ctx.fill();
      }

      time += 0.016;
      animRef.current = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      window.removeEventListener('resize', resize);
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, []);

  return (
    <canvas ref={canvasRef} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 0 }} />
  );
};

const VisualSection = ({ onCircleClick }) => {
  const [circleHovered, setCircleHovered] = useState(false);

  return (
    <section
      style={{
        height: '80vh',
        position: 'relative',
        borderTop: '1px solid rgba(255, 255, 255, 0.2)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.2)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        backgroundColor: '#0a0a0f',
      }}
    >
      <SectionStarfield />
      <button
        style={{
          width: '300px',
          height: '300px',
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          color: 'white',
          fontSize: '0.8rem',
          textTransform: 'uppercase',
          cursor: 'pointer',
          transition: 'transform 0.3s',
          transform: circleHovered ? 'scale(1.1)' : 'scale(1)',
          zIndex: 10,
          background: 'transparent',
          border: 'none',
        }}
        onMouseEnter={() => setCircleHovered(true)}
        onMouseLeave={() => setCircleHovered(false)}
        onClick={onCircleClick}
      >
        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}>
          <GlobeIcon size={300} hovered={circleHovered} />
        </div>
        <span style={{ position: 'relative', zIndex: 2 }}>Request<br />Membership</span>
      </button>
      <div style={{ position: 'absolute', bottom: '2rem', left: '2rem' }}>
        <LabelText>By Application Only</LabelText>
      </div>
      <div style={{ position: 'absolute', bottom: '2rem', right: '2rem' }}>
        <Link to="/criteria" style={{ ...customStyles.linkSmall, textDecoration: 'none' }}>VIEW CRITERIA &#x2295;</Link>
      </div>
    </section>
  );
};

const Footer = () => {
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const footerLinks = {
    Collective: [{ label: 'Mission', to: '/mission' }, { label: 'Members', to: '/members' }, 'Impact'],
    Connect: ['Apply', { label: 'Events', to: '/events' }, { label: 'Contact', to: '/contact' }],
  };

  return (
    <footer
      style={{
        padding: '6rem 0',
        backgroundColor: '#111111',
        fontSize: '0.8rem',
        borderTop: '1px solid rgba(255, 255, 255, 0.2)',
      }}
    >
      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '0 2rem' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(12, 1fr)',
            gap: '2rem',
          }}
        >
          <div
            style={{
              gridColumn: 'span 6',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.5rem',
            }}
          >
            <h3 style={{ marginBottom: '1rem', fontWeight: '400', letterSpacing: '-0.02em' }}>
              Meridian
            </h3>
            <p style={{ color: '#666', maxWidth: '350px' }}>
              A cross-disciplinary collective uniting accomplished Muslim leaders to drive action, capital, and connection for our community.
            </p>
          </div>
          {Object.entries(footerLinks).map(([section, links]) => (
            <div
              key={section}
              style={{
                gridColumn: 'span 3',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.5rem',
              }}
            >
              <div
                style={{
                  color: '#888888',
                  marginBottom: '1rem',
                  fontSize: '0.7rem',
                  textTransform: 'uppercase',
                }}
              >
                {section}
              </div>
              {links.map((link) => (
                <FooterLink key={link.label || link} to={link.to}>{link.label || link}</FooterLink>
              ))}
            </div>
          ))}
        </div>
        {!isMobile && (
          <div
            style={{
              borderTop: '1px solid rgba(255, 255, 255, 0.2)',
              marginTop: '4rem',
              paddingTop: '1rem',
              display: 'flex',
              justifyContent: 'space-between',
              color: '#444',
              fontSize: '0.7rem',
            }}
          >
            <span>&copy;2025 MERIDIAN COLLECTIVE</span>
            <span>ALL RIGHTS RESERVED</span>
          </div>
        )}
      </div>
    </footer>
  );
};

const FooterLink = ({ children, to }) => {
  const [hovered, setHovered] = useState(false);

  if (to) {
    return (
      <Link
        to={to}
        style={{
          color: '#ffffff',
          textDecoration: 'none',
          opacity: hovered ? 0.6 : 1,
          transition: 'opacity 0.2s',
        }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        {children}
      </Link>
    );
  }

  return (
    <button
      type="button"
      style={{
        color: '#ffffff',
        textDecoration: 'none',
        opacity: hovered ? 0.6 : 1,
        transition: 'opacity 0.2s',
        background: 'none',
        border: 'none',
        padding: 0,
        cursor: 'pointer',
        fontFamily: 'inherit',
        fontSize: 'inherit',
        textAlign: 'left',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {children}
    </button>
  );
};

const ApplyModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(0,0,0,0.85)',
        backdropFilter: 'blur(8px)',
      }}
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: '#111111',
          border: '1px solid rgba(255,255,255,0.2)',
          padding: '3rem',
          maxWidth: '600px',
          width: '90%',
          position: 'relative',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          style={{
            position: 'absolute',
            top: '1.5rem',
            right: '1.5rem',
            background: 'none',
            border: 'none',
            color: '#ffffff',
            fontSize: '1.5rem',
            cursor: 'pointer',
            lineHeight: 1,
          }}
          onClick={onClose}
        >
          &times;
        </button>
        <LabelText>Membership</LabelText>
        <h2
          style={{
            fontSize: '2rem',
            fontWeight: '400',
            letterSpacing: '-0.02em',
            marginBottom: '1.5rem',
            marginTop: '1rem',
          }}
        >
          Request to Join
        </h2>
        <p style={{ color: '#888', marginBottom: '2rem', lineHeight: '1.6' }}>
          Meridian membership is by invitation and application. We bring together leaders who have demonstrated excellence in their fields and a commitment to uplifting our community.
        </p>
        <div
          style={{
            display: 'flex',
            gap: '1rem',
            marginBottom: '2rem',
          }}
        >
          {['Tech & Finance', 'Media & Arts', 'Policy & Civic'].map((item) => (
            <div
              key={item}
              style={{
                flex: 1,
                border: '1px solid rgba(255,255,255,0.15)',
                padding: '1rem',
                fontSize: '0.75rem',
                textTransform: 'uppercase',
                color: '#888',
                textAlign: 'center',
              }}
            >
              {item}
            </div>
          ))}
        </div>
        <button
          style={{
            ...customStyles.btnPill,
            width: '100%',
          }}
          onClick={onClose}
        >
          COMING SOON
        </button>
      </div>
    </div>
  );
};

const StarfieldCanvas = () => {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const starsRef = useRef([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let width, height;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };

    const createStars = () => {
      const stars = [];
      const count = 200;
      for (let i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          size: Math.random() * 1.5 + 0.3,
          baseOpacity: Math.random() * 0.6 + 0.2,
          twinkleSpeed: Math.random() * 0.02 + 0.005,
          twinkleOffset: Math.random() * Math.PI * 2,
          color: Math.random() > 0.85
            ? `rgba(180, 180, 255,`  // slight blue tint
            : Math.random() > 0.7
              ? `rgba(255, 220, 180,` // slight warm tint
              : `rgba(255, 255, 255,`,
        });
      }
      // Add a few brighter "cluster" stars for milky way feel
      for (let i = 0; i < 40; i++) {
        const bandY = height * 0.4 + (Math.random() - 0.5) * height * 0.25;
        stars.push({
          x: Math.random() * width,
          y: bandY + (Math.random() - 0.5) * 60,
          size: Math.random() * 0.8 + 0.2,
          baseOpacity: Math.random() * 0.3 + 0.1,
          twinkleSpeed: Math.random() * 0.015 + 0.003,
          twinkleOffset: Math.random() * Math.PI * 2,
          color: `rgba(200, 200, 230,`,
        });
      }
      starsRef.current = stars;
    };

    // Shooting stars
    const shootingStars = [];
    let lastShootTime = 0;
    const shootInterval = 5000; // every 5 seconds

    const spawnShootingStar = (now) => {
      const startX = Math.random() * width * 0.8;
      const startY = Math.random() * height * 0.4;
      const angle = Math.PI / 6 + Math.random() * Math.PI / 6; // 30-60 degrees downward
      const speed = 8 + Math.random() * 6;
      shootingStars.push({
        x: startX,
        y: startY,
        angle,
        speed,
        length: 80 + Math.random() * 60,
        opacity: 1,
        life: 0,
        maxLife: 60 + Math.random() * 30, // frames
      });
      lastShootTime = now;
    };

    window.addEventListener('resize', () => {
      resize();
      createStars();
    });
    resize();
    createStars();

    let time = 0;
    let startTime = performance.now();
    const draw = () => {
      const now = performance.now();
      ctx.fillStyle = '#0a0a0f';
      ctx.fillRect(0, 0, width, height);

      // Subtle milky band
      const gradient = ctx.createRadialGradient(
        width * 0.5, height * 0.4, 0,
        width * 0.5, height * 0.4, width * 0.6
      );
      gradient.addColorStop(0, 'rgba(30, 25, 50, 0.15)');
      gradient.addColorStop(0.5, 'rgba(20, 18, 35, 0.08)');
      gradient.addColorStop(1, 'rgba(10, 10, 15, 0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      starsRef.current.forEach((star) => {
        const twinkle = Math.sin(time * star.twinkleSpeed * 60 + star.twinkleOffset);
        const opacity = star.baseOpacity + twinkle * 0.3;
        const clampedOpacity = Math.max(0.05, Math.min(1, opacity));

        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fillStyle = star.color + clampedOpacity + ')';
        ctx.fill();

        // Subtle glow on brighter stars
        if (star.size > 1 && clampedOpacity > 0.5) {
          ctx.beginPath();
          ctx.arc(star.x, star.y, star.size * 3, 0, Math.PI * 2);
          ctx.fillStyle = star.color + (clampedOpacity * 0.1) + ')';
          ctx.fill();
        }
      });

      // Spawn shooting star every ~5 seconds
      if (now - lastShootTime > shootInterval) {
        spawnShootingStar(now);
      }

      // Draw & update shooting stars
      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const s = shootingStars[i];
        s.life++;
        s.x += Math.cos(s.angle) * s.speed;
        s.y += Math.sin(s.angle) * s.speed;

        // Fade out over lifetime
        const progress = s.life / s.maxLife;
        s.opacity = 1 - progress;

        if (s.life >= s.maxLife) {
          shootingStars.splice(i, 1);
          continue;
        }

        // Draw the shooting star trail
        const tailX = s.x - Math.cos(s.angle) * s.length * s.opacity;
        const tailY = s.y - Math.sin(s.angle) * s.length * s.opacity;

        const grad = ctx.createLinearGradient(tailX, tailY, s.x, s.y);
        grad.addColorStop(0, `rgba(255, 255, 255, 0)`);
        grad.addColorStop(0.7, `rgba(255, 255, 255, ${s.opacity * 0.4})`);
        grad.addColorStop(1, `rgba(255, 255, 255, ${s.opacity * 0.9})`);

        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(s.x, s.y);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Bright head
        ctx.beginPath();
        ctx.arc(s.x, s.y, 1.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${s.opacity})`;
        ctx.fill();

        // Glow around head
        ctx.beginPath();
        ctx.arc(s.x, s.y, 4, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(200, 210, 255, ${s.opacity * 0.15})`;
        ctx.fill();
      }

      time += 0.016;
      animRef.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener('resize', resize);
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: 0,
        opacity: window.innerWidth <= 768 ? 0.3 : 0.5,
      }}
    />
  );
};

const MembersPage = () => {
  const [hoveredBtn, setHoveredBtn] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const inputStyle = {
    width: '100%',
    padding: '0.9rem 0',
    backgroundColor: 'transparent',
    border: 'none',
    borderBottom: '1px solid rgba(255,255,255,0.2)',
    color: '#fff',
    fontSize: '0.85rem',
    fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
    outline: 'none',
    letterSpacing: '0.03em',
    transition: 'border-color 0.3s',
  };

  const labelStyle = {
    fontSize: '0.65rem',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    color: '#555',
    marginBottom: '0.3rem',
    display: 'block',
  };

  const handleSubmit = (e) => {
    e.preventDefault();
  };

  return (
    <div
      style={{
        backgroundColor: '#111111',
        minHeight: '100vh',
        position: 'relative',
        backgroundImage:
          'linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)',
        backgroundSize: '40px 40px',
      }}
    >
      {/* Status line */}
      <div
        style={{
          position: 'absolute',
          top: '2rem',
          right: '2rem',
          fontSize: '0.6rem',
          textTransform: 'uppercase',
          letterSpacing: '0.1em',
          color: '#333',
        }}
      >
        System Status: Nominal
      </div>

      <section
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '0 2rem',
        }}
      >
        <div style={{ width: '100%', maxWidth: '380px', textAlign: 'center' }}>
          <h1
            style={{
              fontSize: '1.3rem',
              fontWeight: '500',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              marginBottom: '3rem',
            }}
          >
            Members Portal
          </h1>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.8rem', textAlign: 'left' }}>
            <div>
              <label style={labelStyle}>Email</label>
              <input
                type="email"
                required
                style={inputStyle}
                onFocus={(e) => e.target.style.borderBottomColor = 'rgba(255,255,255,0.5)'}
                onBlur={(e) => e.target.style.borderBottomColor = 'rgba(255,255,255,0.2)'}
              />
            </div>
            <div>
              <label style={labelStyle}>Password</label>
              <input
                type="password"
                required
                style={inputStyle}
                onFocus={(e) => e.target.style.borderBottomColor = 'rgba(255,255,255,0.5)'}
                onBlur={(e) => e.target.style.borderBottomColor = 'rgba(255,255,255,0.2)'}
              />
            </div>
            <button
              type="submit"
              style={{
                ...customStyles.btnPill,
                width: '100%',
                marginTop: '1rem',
                background: hoveredBtn ? '#ffffff' : '#ffffff',
                color: '#111111',
                fontWeight: '500',
                padding: '1rem 1.8rem',
                border: 'none',
                transition: 'opacity 0.3s',
                opacity: hoveredBtn ? 0.85 : 1,
              }}
              onMouseEnter={() => setHoveredBtn(true)}
              onMouseLeave={() => setHoveredBtn(false)}
            >
              ENTER PORTAL &rarr;
            </button>
          </form>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', marginTop: '3rem' }}>
            {['Build: 14.2.1', 'Encryption: Active', 'v2.4.0'].map((item) => (
              <span
                key={item}
                style={{
                  fontSize: '0.55rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  color: '#333',
                }}
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

const ContactPage = () => {
  const navigate = useNavigate();
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const inputStyle = {
    width: '100%',
    padding: '1rem',
    backgroundColor: 'transparent',
    border: '1px solid rgba(255,255,255,0.2)',
    color: '#fff',
    fontSize: '0.95rem',
    fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
    outline: 'none',
    transition: 'border-color 0.3s',
  };

  const labelStyle = {
    fontSize: '0.7rem',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    color: '#888',
    marginBottom: '0.5rem',
    display: 'block',
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div style={{ backgroundColor: '#0a0a0f', minHeight: '100vh', position: 'relative' }}>
      <StarfieldCanvas />
      <section
        style={{
          maxWidth: '600px',
          margin: '0 auto',
          padding: '12rem 2rem 8rem',
          position: 'relative',
          zIndex: 1,
        }}
      >
        <LabelText style={{ color: '#888' }}>Contact</LabelText>
        <h1
          style={{
            fontSize: '2.5rem',
            fontWeight: '400',
            letterSpacing: '-0.02em',
            marginTop: '0.5rem',
            marginBottom: '1.5rem',
          }}
        >
          Get in Touch
        </h1>
        <p style={{ color: '#888', fontSize: '1rem', lineHeight: '1.7', fontWeight: '300', marginBottom: '3rem' }}>
          Have a question, want to learn more, or think you might be a fit? Reach out and our team will follow up.
        </p>

        {submitted ? (
          <div style={{ border: '1px solid rgba(255,255,255,0.2)', padding: '3rem', textAlign: 'center' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: '400', marginBottom: '1rem' }}>Thank you.</h2>
            <p style={{ color: '#888', lineHeight: '1.7' }}>We have received your message and will be in touch soon.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'flex', gap: '1.5rem' }}>
              <div style={{ flex: 1 }}>
                <label style={labelStyle}>First Name</label>
                <input type="text" required style={inputStyle} onFocus={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.5)'} onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.2)'} />
              </div>
              <div style={{ flex: 1 }}>
                <label style={labelStyle}>Last Name</label>
                <input type="text" required style={inputStyle} onFocus={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.5)'} onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.2)'} />
              </div>
            </div>
            <div>
              <label style={labelStyle}>Email</label>
              <input type="email" required style={inputStyle} onFocus={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.5)'} onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.2)'} />
            </div>
            <div>
              <label style={labelStyle}>City</label>
              <input type="text" style={inputStyle} onFocus={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.5)'} onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.2)'} />
            </div>
            <div>
              <label style={labelStyle}>Industry</label>
              <input type="text" style={inputStyle} onFocus={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.5)'} onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.2)'} />
            </div>
            <div>
              <label style={labelStyle}>Message</label>
              <textarea required rows={5} style={{ ...inputStyle, resize: 'vertical' }} onFocus={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.5)'} onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.2)'} />
            </div>
            <button type="submit" style={{ ...customStyles.btnPill, width: '100%', marginTop: '0.5rem' }}>
              SUBMIT
            </button>
          </form>
        )}

        <div style={{ borderTop: '1px solid rgba(255,255,255,0.2)', paddingTop: '2rem', marginTop: '3rem' }}>
          <LinkSmall onClick={() => navigate('/')}>BACK TO HOME &#x2295;</LinkSmall>
        </div>
      </section>
    </div>
  );
};

const EventsPage = () => {
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div style={{ backgroundColor: '#0a0a0f', minHeight: '100vh', position: 'relative' }}>
      <StarfieldCanvas />

      {/* Hero - big serif centered heading inspired by screenshot */}
      <section
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          padding: '0 2rem',
          position: 'relative',
          zIndex: 1,
        }}
      >
        <h1
          style={{
            fontSize: 'clamp(3rem, 8vw, 6rem)',
            fontWeight: '400',
            fontFamily: "'Georgia', 'Times New Roman', serif",
            letterSpacing: '-0.02em',
            lineHeight: '1.1',
            marginBottom: '3rem',
            maxWidth: '900px',
          }}
        >
          Where the collective comes together.
        </h1>
        <p
          style={{
            fontSize: '1.15rem',
            color: '#999',
            maxWidth: '700px',
            lineHeight: '1.8',
            fontWeight: '300',
          }}
        >
          Invite only gatherings for Muslim leaders across technology, healthcare, finance, creative arts, policy, media, and academia. Our events are where relationships are built, ideas are exchanged, and the{' '}
          <strong style={{ color: '#fff' }}>collective power</strong> of the Muslim professional community comes to life.
        </p>
      </section>

      {/* Details */}
      <section
        style={{
          maxWidth: '800px',
          margin: '0 auto',
          padding: '0 2rem 6rem',
          position: 'relative',
          zIndex: 1,
        }}
      >
        <p
          style={{
            fontSize: '1.1rem',
            color: '#999',
            lineHeight: '1.8',
            fontWeight: '300',
            marginBottom: '3rem',
            textAlign: 'center',
          }}
        >
          Every gathering is intentionally curated to bring together individuals who are actively shaping their industries and committed to lifting others as they climb.
        </p>

        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '2rem',
            marginBottom: '5rem',
            flexWrap: 'wrap',
          }}
        >
          {['New York City', 'Los Angeles', 'San Francisco'].map((city) => (
            <div
              key={city}
              style={{
                border: '1px solid rgba(255,255,255,0.15)',
                padding: '1.2rem 2rem',
                fontSize: '0.8rem',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                color: '#888',
              }}
            >
              {city}
            </div>
          ))}
        </div>

        <p
          style={{
            fontSize: '0.8rem',
            textTransform: 'uppercase',
            letterSpacing: '0.1em',
            color: '#555',
            textAlign: 'center',
            marginBottom: '4rem',
          }}
        >
          More cities coming soon.
        </p>

        {/* How to Get an Invite */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.15)', paddingTop: '4rem' }}>
          <h2
            style={{
              fontSize: '2.5rem',
              fontWeight: '400',
              fontFamily: "'Georgia', 'Times New Roman', serif",
              letterSpacing: '-0.02em',
              marginBottom: '2rem',
            }}
          >
            How to Get an Invite
          </h2>
          <p style={{ fontSize: '1.1rem', color: '#999', lineHeight: '1.8', fontWeight: '300', marginBottom: '3rem' }}>
            Meridian events operate on a nomination basis. All attendees are nominated by current members or vetted through our internal review process. If you are a mid-career to senior professional with a demonstrated track record in your field, there are two ways in:
          </p>

          <div style={{ display: 'flex', gap: '2rem', marginBottom: '3rem', flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: '280px', borderLeft: '1px solid rgba(255,255,255,0.2)', paddingLeft: '1.5rem' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: '400', marginBottom: '1rem' }}>
                Get Nominated
              </h3>
              <p style={{ fontSize: '1rem', color: '#888', lineHeight: '1.7', fontWeight: '300' }}>
                If someone in the Meridian network knows your work, they can put your name forward. Nominations are reviewed on a rolling basis.
              </p>
            </div>
            <div style={{ flex: 1, minWidth: '280px', borderLeft: '1px solid rgba(255,255,255,0.2)', paddingLeft: '1.5rem' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: '400', marginBottom: '1rem' }}>
                Request Consideration
              </h3>
              <p style={{ fontSize: '1rem', color: '#888', lineHeight: '1.7', fontWeight: '300' }}>
                If you believe you meet our membership criteria, you can submit your information for review. Include your name, city, industry, and a brief note on what you do. Our team will follow up if there is a fit.
              </p>
            </div>
          </div>

          <p style={{ fontSize: '1.05rem', color: '#666', lineHeight: '1.8', fontWeight: '300', marginBottom: '3rem' }}>
            Meridian is selective because the value of every room we build depends on who is in it. If you are not yet at a stage where Meridian is the right fit, stay connected. We are building pathways for emerging professionals through our{' '}
            <strong style={{ color: '#bbb' }}>Fellowship program</strong>.
          </p>

          <div style={{ borderTop: '1px solid rgba(255,255,255,0.2)', paddingTop: '2rem' }}>
            <LinkSmall onClick={() => navigate('/')}>BACK TO HOME &#x2295;</LinkSmall>
          </div>
        </div>
      </section>
    </div>
  );
};

const ApplyPage = () => {
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div style={{ backgroundColor: '#111111', minHeight: '100vh', position: 'relative' }}>
      <section
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          padding: '0 2rem',
        }}
      >
        <LabelText style={{ color: '#888', marginBottom: '1.5rem' }}>Membership</LabelText>
        <h1
          style={{
            fontSize: 'clamp(2.5rem, 6vw, 5rem)',
            fontWeight: '300',
            letterSpacing: '-0.02em',
            lineHeight: '1.1',
            marginBottom: '2rem',
          }}
        >
          Request to Join
        </h1>
        <p
          style={{
            fontSize: '1.1rem',
            color: '#888',
            maxWidth: '550px',
            lineHeight: '1.7',
            fontWeight: '300',
            marginBottom: '3rem',
          }}
        >
          Meridian membership is by invitation and application. We bring together leaders who have demonstrated excellence in their fields and a commitment to uplifting our community.
        </p>
        <button
          style={{
            ...customStyles.btnPill,
            marginBottom: '2rem',
          }}
        >
          COMING SOON
        </button>
        <div style={{ marginTop: '1rem' }}>
          <LinkSmall onClick={() => navigate('/')}>BACK TO HOME &#x2295;</LinkSmall>
        </div>
      </section>
    </div>
  );
};

const PillarsPage = () => {
  const navigate = useNavigate();
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  useEffect(() => {
    window.scrollTo(0, 0);
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const pillars = [
    {
      word: 'AGGREGATE',
      desc: 'Assemble a cross-disciplinary network of the most accomplished Muslim leaders in technology, finance, creative arts, policy, media, and academia. Meridian identifies and convenes the individuals who are already shaping their industries and brings them into a shared ecosystem where isolated excellence becomes collective power.',
    },
    {
      word: 'ACTIVATE',
      desc: 'Channel that collective power toward solving structural challenges facing Muslim communities, from representation and narrative change to economic development and civic participation. Meridian is not a passive network. It is an operating body that directs talent, capital, and influence toward the problems that matter most.',
    },
    {
      word: 'ACCELERATE',
      desc: 'Build an intergenerational pipeline through mentorship, investment, and institutional support that ensures Muslim excellence compounds over decades. The leaders at the table today are responsible for making sure the next generation has a seat. Meridian creates the structured pathways, fellowships, funding, and access, to make that inevitable.',
    },
  ];

  return (
    <div style={{ backgroundColor: isMobile ? '#111111' : '#0a0a0f', minHeight: '100vh', position: 'relative' }}>
      {!isMobile && <StarfieldCanvas />}
      <section
        style={{
          maxWidth: '1400px',
          margin: '0 auto',
          padding: isMobile ? '8rem 1.5rem 4rem' : '10rem 2rem 8rem',
          position: 'relative',
          zIndex: 1,
        }}
      >
        {pillars.map((pillar, i) => (
          <div
            key={i}
            style={{
              display: 'flex',
              flexDirection: isMobile ? 'column' : 'row',
              gap: isMobile ? '1.5rem' : '4rem',
              marginBottom: i < pillars.length - 1 ? (isMobile ? '3rem' : '6rem') : '4rem',
              alignItems: 'flex-start',
            }}
          >
            <div style={{ flex: isMobile ? 'none' : '0 0 45%' }}>
              <h2
                style={{
                  fontSize: isMobile ? '2.5rem' : 'clamp(3rem, 7vw, 5.5rem)',
                  fontWeight: '300',
                  letterSpacing: '-0.02em',
                  lineHeight: '1',
                }}
              >
                {pillar.word}
              </h2>
            </div>
            <div style={{ flex: '1' }}>
              <p
                style={{
                  fontSize: isMobile ? '0.75rem' : '0.8rem',
                  lineHeight: '1.8',
                  color: '#999',
                  fontFamily: "'Courier New', Courier, monospace",
                  textTransform: 'uppercase',
                  letterSpacing: '0.03em',
                }}
              >
                {pillar.desc}
              </p>
            </div>
          </div>
        ))}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.2)', paddingTop: '2rem', marginTop: '2rem' }}>
          <LinkSmall onClick={() => navigate('/')}>BACK TO HOME &#x2295;</LinkSmall>
        </div>
      </section>
    </div>
  );
};

const CriteriaPage = () => {
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const coreCriteria = [
    {
      title: 'Professional Standing',
      desc: 'You play a meaningful role in your industry. This might mean leading a team, building a company, managing major projects, producing creative work, or helping shape policy.',
    },
    {
      title: 'Real Impact',
      desc: 'You have built, launched, led, or improved something that matters. Meridian looks for people who have actually done the work.',
    },
    {
      title: 'Industry Respect',
      desc: 'People in your field know and respect your work. This could come through leadership roles, published work, speaking, media, or simply a strong reputation among peers.',
    },
    {
      title: 'Forward Momentum',
      desc: 'You are still building. Meridian members are in an active phase of growth, whether that means scaling a company, stepping into leadership, or launching new work.',
    },
    {
      title: 'Commitment to Community',
      desc: 'Members believe success should benefit others. They are willing to mentor, share knowledge, and support other Muslims building in their fields.',
    },
  ];

  const industries = [
    'Technology and venture',
    'Finance',
    'Creative arts and media',
    'Policy and law',
    'Medicine and science',
    'Business and operations',
  ];

  return (
    <div style={{ backgroundColor: '#111111', minHeight: '100vh' }}>
      {/* Header area */}
      <section
        style={{
          textAlign: 'center',
          paddingTop: '10rem',
          paddingBottom: '4rem',
        }}
      >
        <p
          style={{
            fontSize: '0.7rem',
            textTransform: 'uppercase',
            letterSpacing: '0.15em',
            color: '#888',
            marginBottom: '3rem',
          }}
        >
          Membership Criteria
        </p>
      </section>

      {/* Intro */}
      <section style={{ maxWidth: '800px', margin: '0 auto', padding: '0 2rem 4rem' }}>
        <p style={{ fontSize: '1.15rem', lineHeight: '1.8', color: '#bbb', fontWeight: '300', marginBottom: '1.5rem' }}>
          Meridian gatherings are for Muslim professionals who are actively shaping their industries.
          It is not about titles or r&eacute;sum&eacute;s. It is about momentum, real work, and a commitment to lifting others along the way.
        </p>
      </section>

      {/* Who Meridian Is For */}
      <section style={{ maxWidth: '800px', margin: '0 auto', padding: '0 2rem 4rem' }}>
        <h2 style={{ fontSize: '1.8rem', fontWeight: '400', letterSpacing: '-0.02em', marginBottom: '1.5rem' }}>
          Who Meridian Is For
        </h2>
        <p style={{ fontSize: '1.1rem', lineHeight: '1.8', color: '#bbb', fontWeight: '300', marginBottom: '1.5rem' }}>
          Meridian members are typically mid-career or senior professionals, usually about 8+ years into their field, who have built credibility and are continuing to grow.
        </p>
        <p style={{ fontSize: '1.1rem', lineHeight: '1.8', color: '#bbb', fontWeight: '300' }}>
          You do not need to be a CEO. But you should be someone whose work is respected and whose career is clearly moving forward.
        </p>
      </section>

      {/* Core Criteria - numbered list */}
      <section style={{ maxWidth: '800px', margin: '0 auto', padding: '0 2rem 4rem' }}>
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.15)' }}>
          {coreCriteria.map((item, i) => (
            <div
              key={i}
              style={{
                borderBottom: '1px solid rgba(255,255,255,0.15)',
                padding: '3rem 0',
                display: 'flex',
                gap: '3rem',
              }}
            >
              <span style={{ fontSize: '0.85rem', color: '#555', fontWeight: '300', minWidth: '30px' }}>
                {String(i + 1).padStart(2, '0')}
              </span>
              <div>
                <h3
                  style={{
                    fontSize: '1.2rem',
                    fontWeight: '600',
                    letterSpacing: '0.05em',
                    textTransform: 'uppercase',
                    marginBottom: '1rem',
                  }}
                >
                  {item.title}
                </h3>
                <p style={{ fontSize: '1rem', lineHeight: '1.7', color: '#999', fontWeight: '300' }}>
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Industries We See Often */}
      <section style={{ maxWidth: '800px', margin: '0 auto', padding: '0 2rem 4rem' }}>
        <h2 style={{ fontSize: '1.8rem', fontWeight: '400', letterSpacing: '-0.02em', marginBottom: '2rem' }}>
          Industries We See Often
        </h2>
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.15)' }}>
          {industries.map((item, i) => (
            <div
              key={i}
              style={{
                borderBottom: '1px solid rgba(255,255,255,0.15)',
                padding: '1.5rem 0',
                display: 'flex',
                gap: '3rem',
                alignItems: 'center',
              }}
            >
              <span style={{ fontSize: '1.05rem', color: '#bbb', fontWeight: '300' }}>
                {item}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* How You Join */}
      <section style={{ maxWidth: '800px', margin: '0 auto', padding: '0 2rem 4rem' }}>
        <h2 style={{ fontSize: '1.8rem', fontWeight: '400', letterSpacing: '-0.02em', marginBottom: '1.5rem' }}>
          How You Join
        </h2>
        <p style={{ fontSize: '1.1rem', lineHeight: '1.8', color: '#bbb', fontWeight: '300', marginBottom: '1.5rem' }}>
          Meridian operates through invitation and nomination. Members nominate candidates, and a small committee reviews each nomination.
        </p>
        <p style={{ fontSize: '1.1rem', lineHeight: '1.8', color: '#bbb', fontWeight: '300', marginBottom: '1.5rem' }}>
          The goal is not exclusivity. The value of Meridian comes from the quality and intention of the people in the room.
        </p>
        <p style={{ fontSize: '1.1rem', lineHeight: '1.8', color: '#bbb', fontWeight: '300' }}>
          For earlier-career professionals, Meridian will offer a Fellowship program for high-potential emerging leaders.
        </p>
      </section>

      {/* Back link */}
      <section style={{ maxWidth: '800px', margin: '0 auto', padding: '0 2rem 8rem' }}>
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.2)', paddingTop: '2rem' }}>
          <LinkSmall onClick={() => navigate('/')}>BACK TO HOME &#x2295;</LinkSmall>
        </div>
      </section>
    </div>
  );
};

const AboutPage = () => {
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const sections = [
    {
      heading: 'The Question That Started Everything',
      paragraphs: [
        'Muslim professionals are everywhere. They are leading surgical teams, closing billion dollar deals, directing films, shaping policy, building companies from nothing. They sit at the highest levels of every industry that defines modern culture. And yet, for all that individual excellence, there has never been an infrastructure to connect it, concentrate it, and deploy it with purpose.',
        'That disconnect is what gave rise to Meridian.',
      ],
    },
    {
      heading: 'What We Saw',
      paragraphs: [
        'We saw a generation of Muslim leaders operating in silos. A venture capitalist in San Francisco who had never met the filmmaker in Los Angeles doing groundbreaking work. A policy advisor in Washington with no line to the founder in Austin building technology that could reshape her field. A Wall Street executive who mentors informally but has no structured way to reach the young professionals who need him most.',
        'The talent was never the problem. The table was.',
        'There was no room where a Muslim surgeon, a hedge fund manager, a Pulitzer winning journalist, and a tech founder could sit together, share a meal, and ask: what are we building, and who are we building it for?',
      ],
    },
    {
      heading: 'Why Now',
      paragraphs: [
        'Muslim communities across the West are entering a pivotal chapter. A critical mass of professionals has reached positions of real influence. The question is no longer whether Muslims can succeed individually. The question is whether that success can be organized into something larger, something that creates opportunity for the next generation and addresses the challenges our communities face at home and abroad.',
        'Meridian exists because we believe the answer is yes, but only if someone builds the connective tissue.',
      ],
    },
    {
      heading: 'What Meridian Is',
      paragraphs: [
        'Meridian is the premier cross-disciplinary collective that unites, invests in, and champions Muslim leaders across every culture defining industry: technology, finance, creative arts, policy, and beyond.',
        'We are not an advocacy organization. We are not a networking club. We are an operating collective that aggregates the most accomplished Muslim leaders across industries and leverages their collective financial, intellectual, and creative capabilities to solve the hardest problems facing our community.',
        'We host intimate gatherings where trust is built over meals, not pitch decks. We run industry specific guilds where professionals collaborate on real projects. We mentor emerging talent through structured programs that pair them with leaders who have walked the path before them. And we invest, directly and strategically, in the ventures, causes, and ideas that move our communities forward.',
      ],
    },
    {
      heading: 'The Name',
      paragraphs: [
        'A meridian is a line of longitude, an invisible arc that connects the farthest points on earth. It is a navigational constant. No matter where you are, a meridian orients you. It tells you where you stand in relation to the rest of the world.',
        'That is what we aim to be for the Muslim professional community: a fixed point of orientation, connection, and collective direction.',
      ],
    },
    {
      heading: 'Who We Are Building For',
      paragraphs: [
        'Meridian serves two audiences. First, the established leaders: the executives, founders, investors, creatives, and policymakers who have already built something meaningful and want to put their success in service of something bigger. Second, the next generation: the young professionals, graduate students, and emerging voices who have the talent and the drive but lack the access, mentorship, and resources to reach their full potential.',
        'We believe that when you connect the top of the mountain to the base, everyone rises.',
      ],
    },
    {
      heading: 'What Comes Next',
      paragraphs: [
        'Meridian is just getting started. We are building something intended to last for generations, not a moment but a movement. Every dinner we host, every guild session we convene, every mentorship match we make is a brick in a foundation designed to outlast any one of us.',
        'The talent has always been here. Meridian is simply the room where it finally converges.',
      ],
    },
  ];

  return (
    <div style={{ backgroundColor: '#0a0a0f', minHeight: '100vh', position: 'relative' }}>
      <StarfieldCanvas />
      {/* Hero - inspired by the screenshot */}
      <section
        style={{
          minHeight: '100vh',
          display: 'flex',
          position: 'relative',
          zIndex: 1,
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          padding: '0 2rem',
        }}
      >
        <h1
          style={{
            fontSize: 'clamp(3rem, 8vw, 7rem)',
            fontWeight: '300',
            letterSpacing: '-0.02em',
            lineHeight: '1',
            marginBottom: '2rem',
          }}
        >
          ABOUT<br />MERIDIAN
        </h1>
        <p
          style={{
            fontSize: '1.1rem',
            color: '#888',
            maxWidth: '500px',
            fontWeight: '300',
            fontStyle: 'italic',
            lineHeight: '1.6',
          }}
        >
          The premier cross-disciplinary collective uniting Muslim leaders across every industry that defines modern culture.
        </p>
      </section>

      {/* Content sections */}
      <section style={{ maxWidth: '800px', margin: '0 auto', padding: '0 2rem 8rem', position: 'relative', zIndex: 1 }}>
        {sections.map((section, i) => (
          <div key={i} style={{ marginBottom: '5rem' }}>
            <LabelText>{String(i + 1).padStart(2, '0')}</LabelText>
            <h2
              style={{
                fontSize: '2rem',
                fontWeight: '400',
                letterSpacing: '-0.02em',
                marginTop: '0.5rem',
                marginBottom: '2rem',
                lineHeight: '1.1',
              }}
            >
              {section.heading}
            </h2>
            {section.paragraphs.map((text, j) => (
              <p
                key={j}
                style={{
                  fontSize: '1.1rem',
                  lineHeight: '1.8',
                  color: '#bbb',
                  marginBottom: '1.5rem',
                  fontWeight: '300',
                }}
              >
                {text}
              </p>
            ))}
          </div>
        ))}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.2)', paddingTop: '2rem' }}>
          <LinkSmall onClick={() => navigate('/')}>BACK TO HOME &#x2295;</LinkSmall>
        </div>
      </section>
    </div>
  );
};

const MissionPage = () => {
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const paragraphs = [
    'Meridian exists to serve as a force for good, empowering Muslim communities at home and abroad, not through advocacy alone, but through action, capital, and connection.',
    'We invest in the ventures that matter. We back Muslim founders, artists, scholars, and builders, not as charity, but as a strategic bet on a future the world needs. When a Muslim entrepreneur is building something extraordinary, they should not have to do it without their own community behind them.',
    'We build the talent pipeline that is missing. Through mentorship, fellowships, and intentional pairing of emerging talent with established leaders, we ensure the next generation does not have to navigate their path alone. We find them early, resource them fully, and connect them to each other, because individual achievement without community infrastructure is a ceiling, not a launchpad.',
    'We create lasting impact across every discipline. From technology to policy, from media to medicine, from finance to the arts, Meridian aggregates the collective financial, intellectual, and creative capabilities of Muslim leaders and directs them toward the hardest problems facing our community. We do not wait for institutions to make room for us. We build our own rooms, intimate, trusted, and designed to produce outcomes, not applause.',
    'We are grounded in the belief that Muslim excellence is not something to aspire to. It is already here, in every industry, in every city, in every generation. What has been missing is not the talent. It is the infrastructure to connect it, amplify it, and deploy it at scale. Meridian is that infrastructure.',
    'We speak with the confidence of a civilization, not the defensiveness of a minority. We are not asking for permission. We are building something permanent, and everyone who shares this vision is welcome at the table.',
  ];

  return (
    <section
      style={{
        minHeight: '100vh',
        paddingTop: '10rem',
        paddingBottom: '6rem',
        backgroundColor: '#111111',
      }}
    >
      <div style={{ maxWidth: '800px', margin: '0 auto', padding: '0 2rem' }}>
        <LabelText>Our Mission</LabelText>
        <h1
          style={{
            fontSize: 'clamp(2.5rem, 6vw, 4rem)',
            fontWeight: '400',
            letterSpacing: '-0.02em',
            marginTop: '1rem',
            marginBottom: '3rem',
            lineHeight: '1',
          }}
        >
          Why We Exist
        </h1>
        {paragraphs.map((text, i) => (
          <p
            key={i}
            style={{
              fontSize: '1.15rem',
              lineHeight: '1.8',
              color: i === 0 ? '#ffffff' : '#bbb',
              marginBottom: '2rem',
              fontWeight: i === 0 ? '400' : '300',
            }}
          >
            {text}
          </p>
        ))}
        <div style={{ marginTop: '3rem', borderTop: '1px solid rgba(255,255,255,0.2)', paddingTop: '2rem' }}>
          <LinkSmall onClick={() => navigate('/')}>BACK TO HOME &#x2295;</LinkSmall>
        </div>
      </div>
    </section>
  );
};

const HomePage = () => {
  const [applyOpen, setApplyOpen] = useState(false);

  return (
    <>
      <HeroSection />
      <FeatureStrip />
      <BigTextSection />
      <PillarsSection />
      <VisualSection onCircleClick={() => setApplyOpen(true)} />
      <Footer />
      <ApplyModal isOpen={applyOpen} onClose={() => setApplyOpen(false)} />
    </>
  );
};

const App = () => {
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      * { box-sizing: border-box; margin: 0; padding: 0; -webkit-font-smoothing: antialiased; }
      body { background-color: #111111; overflow-x: hidden; }
      h1, h2, h3, h4 { font-weight: 400; letter-spacing: -0.02em; }
      @media (max-width: 768px) {
        .hero-title { font-size: 4rem !important; }
        .big-copy { font-size: 1.5rem !important; }
      }
    `;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  return (
    <Router basename="/">
      <div style={customStyles.body}>
        <Header />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/members" element={<MembersPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/events" element={<EventsPage />} />
          <Route path="/apply" element={<ApplyPage />} />
          <Route path="/pillars" element={<PillarsPage />} />
          <Route path="/criteria" element={<CriteriaPage />} />
          <Route path="/mission" element={<MissionPage />} />
        </Routes>
      </div>
    </Router>
  );
};

export default App;
