"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { getSiteCopy, LANGUAGES } from "@/lib/site-copy";

function BorderTrails() {
  return (
    <div className="runner-track" aria-hidden="true">
      <span className="track-line track-line-1" />
      <span className="track-line track-line-2" />
      <span className="track-line track-line-3" />
    </div>
  );
}

function useTheme() {
  const [mode, setMode] = useState("light");

  useEffect(() => {
    const saved = window.localStorage.getItem("voyageai.website.theme");
    const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const next = saved === "dark" || saved === "light" ? saved : systemDark ? "dark" : "light";
    setMode(next);
    document.documentElement.setAttribute("data-theme", next);
  }, []);

  const toggle = () => {
    setMode((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      window.localStorage.setItem("voyageai.website.theme", next);
      return next;
    });
  };

  return {
    mode,
    toggle,
  };
}

function useLanguage() {
  const [language, setLanguage] = useState("en");

  useEffect(() => {
    const saved = window.localStorage.getItem("voyageai.website.lang");
    const next = LANGUAGES.includes(saved) ? saved : "en";
    setLanguage(next);
    document.documentElement.lang = next;
  }, []);

  const changeLanguage = (next) => {
    if (!LANGUAGES.includes(next)) {
      return;
    }
    setLanguage(next);
    document.documentElement.lang = next;
    window.localStorage.setItem("voyageai.website.lang", next);
  };

  return {
    language,
    changeLanguage,
  };
}

function useRevealAnimation() {
  useEffect(() => {
    const elements = document.querySelectorAll("[data-reveal]");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.2,
      }
    );

    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);
}

export default function LandingPage() {
  const { mode, toggle } = useTheme();
  const { language, changeLanguage } = useLanguage();
  useRevealAnimation();
  const currentYear = useMemo(() => new Date().getFullYear(), []);
  const t = getSiteCopy(language);

  return (
    <div className="site-page">
      <div className="bg-orb bg-orb-top" aria-hidden="true" />
      <div className="bg-orb bg-orb-bottom" aria-hidden="true" />

      <header className="site-header">
        <div className="brand">
          <Image src="/app-icon.png" alt="Voyage AI" width={1536} height={1024} className="brand-logo" />
          <div className="brand-text">
            <p className="brand-name">{t.brandName}</p>
            <p className="brand-sub">{t.brandSub}</p>
          </div>
        </div>

        <nav className="main-nav" aria-label={t.navAria}>
          <a href="#features">{t.nav.features}</a>
          <a href="#how">{t.nav.how}</a>
          <a href="#preview">{t.nav.preview}</a>
          <a href="#contact">{t.nav.contact}</a>
        </nav>

        <div className="header-controls">
          <div className="lang-switch" aria-label={t.langLabel}>
            {LANGUAGES.map((item) => (
              <button
                key={item}
                type="button"
                className={`lang-btn ${language === item ? "active" : ""}`}
                onClick={() => changeLanguage(item)}
              >
                {item.toUpperCase()}
              </button>
            ))}
          </div>

          <button
            className="mode-toggle"
            type="button"
            onClick={toggle}
            aria-label={t.themeToggle.aria}
          >
            <span className="mode-toggle-dot" />
            <span>{mode === "dark" ? t.themeToggle.light : t.themeToggle.dark}</span>
          </button>
        </div>
      </header>

      <main>
        <section className="section hero reveal" data-reveal>
          <div className="hero-copy">
            <p className="eyebrow">{t.hero.eyebrow}</p>
            <h1>{t.hero.title}</h1>
            <p className="lead">{t.hero.lead}</p>
            <div className="hero-tags">
              {t.hero.tags.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>
            <div className="hero-actions">
              <a className="btn btn-primary" href="#contact">
                {t.hero.primary}
              </a>
              <a className="btn btn-secondary" href="#preview">
                {t.hero.secondary}
              </a>
            </div>
          </div>

          <div className="hero-visual">
            <div className="phone-shell">
              <div className="phone-head">
                <span>{t.hero.planner}</span>
                <span className="season-pill">{t.hero.season}</span>
              </div>
              <Image
                src="/first-slide.jpg"
                width={530}
                height={900}
                alt={t.hero.previewAlt}
                className="phone-image"
              />
              <div className="phone-foot">
                {t.hero.tabs.map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="section reveal" id="features" data-reveal>
          <div className="section-head">
            <p className="eyebrow">{t.features.eyebrow}</p>
            <h2>{t.features.title}</h2>
          </div>
          <div className="feature-grid">
            {t.features.cards.map((card) => (
              <article className="feature-card trace-card" key={card.title}>
                <h3>{card.title}</h3>
                <p>{card.desc}</p>
                <BorderTrails />
              </article>
            ))}
          </div>
        </section>

        <section className="section reveal" id="how" data-reveal>
          <div className="section-head">
            <p className="eyebrow">{t.flow.eyebrow}</p>
            <h2>{t.flow.title}</h2>
          </div>
          <div className="steps">
            {t.flow.cards.map((card, index) => (
              <article className="step-card trace-card" key={card.title}>
                <p className="step-num">{String(index + 1).padStart(2, "0")}</p>
                <h3>{card.title}</h3>
                <p>{card.desc}</p>
                <BorderTrails />
              </article>
            ))}
          </div>
        </section>

        <section className="section reveal" id="preview" data-reveal>
          <div className="section-head">
            <p className="eyebrow">{t.preview.eyebrow}</p>
            <h2>{t.preview.title}</h2>
          </div>
          <div className="gallery">
            <figure className="gallery-card">
              <Image src="/first-slide.jpg" width={530} height={900} alt={t.preview.alt[0]} />
              <figcaption>{t.preview.captions[0]}</figcaption>
            </figure>
            <figure className="gallery-card">
              <Image src="/second-slide.png" width={530} height={900} alt={t.preview.alt[1]} />
              <figcaption>{t.preview.captions[1]}</figcaption>
            </figure>
            <figure className="gallery-card">
              <Image src="/third-slide.png" width={530} height={900} alt={t.preview.alt[2]} />
              <figcaption>{t.preview.captions[2]}</figcaption>
            </figure>
          </div>
        </section>

        <section className="section cta reveal" id="contact" data-reveal>
          <p className="eyebrow">{t.cta.eyebrow}</p>
          <h2>{t.cta.title}</h2>
          <p>{t.cta.lead}</p>
          <form className="cta-form" onSubmit={(event) => event.preventDefault()}>
            <input type="email" placeholder={t.cta.placeholder} aria-label={t.cta.emailAria} />
            <button className="btn btn-primary" type="submit">
              {t.cta.button}
            </button>
          </form>
        </section>
      </main>

      <footer className="site-footer">
        <p>&copy; {currentYear} {t.footer.line1}</p>
        <p>{t.footer.line2}</p>
      </footer>
    </div>
  );
}
