import React, { useState, useEffect } from 'react';
import { Sun, Moon, Menu, X, Globe } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import styles from './Header.module.css';

export const Header: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const { locale, toggleLocale, t } = useLanguage();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const closeMenu = () => {
    setIsMobileMenuOpen(false);
  };

  const navLinks = [
    { href: '#about', label: t.nav.about },
    { href: '#skills', label: t.nav.skills },
    { href: '#projects', label: t.nav.projects },
    { href: '#contacts', label: t.nav.contacts },
  ];

  return (
    <header className={styles.header} id="top">
      <div className={`container ${styles.headerContainer}`}>
        <a href="#top" className={styles.logo} aria-label="Portfolio">
          <svg
            className={styles.logoCrest}
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M12 2L17 12L12 22L7 12L12 2Z"
              stroke="currentColor"
              strokeWidth="1.5"
              fill="var(--accent-soft)"
            />
            <path d="M5 12H19" stroke="currentColor" strokeWidth="1.2" opacity="0.7" />
          </svg>
          <span className={styles.logoName}>Portfolio</span>
        </a>

        <nav className={styles.desktopNav} aria-label="Desktop Navigation">
          <ul className={styles.navList}>
            {navLinks.map((link) => (
              <li key={link.href}>
                <a href={link.href} className={styles.navLink}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.actions}>
          <button
            type="button"
            onClick={toggleLocale}
            className={styles.langButton}
            aria-label={t.controls.switchLanguage}
            title={t.controls.switchLanguage}
          >
            <Globe size={16} className={styles.langIcon} aria-hidden="true" />
            <span className={styles.langLabel}>
              <span className={locale === 'ru' ? styles.langActive : ''}>RU</span>
              <span className={styles.langDivider}>/</span>
              <span className={locale === 'en' ? styles.langActive : ''}>EN</span>
            </span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className={styles.themeButton}
            aria-label={theme === 'dark' ? t.controls.switchToLight : t.controls.switchToDark}
            title={theme === 'dark' ? t.controls.switchToLight : t.controls.switchToDark}
          >
            {theme === 'dark' ? (
              <Sun size={18} className={styles.sunIcon} aria-hidden="true" />
            ) : (
              <Moon size={18} className={styles.moonIcon} aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            className={styles.burgerButton}
            aria-label={isMobileMenuOpen ? t.nav.closeMenu : t.nav.openMenu}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-nav-menu"
          >
            {isMobileMenuOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div
          id="mobile-nav-menu"
          className={styles.mobileNav}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          <ul className={styles.mobileNavList}>
            {navLinks.map((link) => (
              <li key={link.href}>
                <a href={link.href} className={styles.mobileNavLink} onClick={closeMenu}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
};
