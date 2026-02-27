import React, { useEffect, useRef, useState } from "react";

export function ParallaxHero() {
  const containerRef = useRef(null);
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const progress = Math.min(Math.max(-rect.top / 500, 0), 1);
      setOffset(progress);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const layerStyle = (depth) => ({
    transform: `translateY(${offset * depth * 60}px)`,
  });

  return (
    <section ref={containerRef} className="hero">
      <div className="hero-bg-glow" style={layerStyle(-0.4)} />
      <div className="hero-bg-grid" style={layerStyle(-0.2)} />

      <div className="hero-content" style={layerStyle(-1)}>
        <div className="hero-badge">🚀 Multi-Tenant SaaS CMS</div>

        <h1 className="hero-title">
          Build, manage, and publish content
          <span className="hero-accent"> at scale</span>
        </h1>

        <p className="hero-subtitle">
          A production-ready MERN platform with RBAC, draft workflows,
          analytics, and beautiful publishing experiences.
        </p>

        <div className="hero-actions">
          <a href="/login" className="hero-btn-primary">
            Open Dashboard
          </a>
          <a href="#posts" className="hero-btn-secondary">
            Explore Content
          </a>
        </div>
      </div>
    </section>
  );
}