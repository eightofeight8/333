import React from 'react';
import { ArrowUp } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { profileData } from '../../data/portfolioData';
import styles from './Footer.module.css';

export const Footer: React.FC = () => {
  const { locale, t } = useLanguage();
  const currentYear = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.footerContainer}`}>
        <p className={styles.copyright}>
          © {currentYear} {profileData.name[locale]}. {t.footer.rights}
        </p>

        <a href="#top" className={styles.backToTop} aria-label={t.footer.backToTop}>
          <span>{t.footer.backToTop}</span>
          <ArrowUp size={16} aria-hidden="true" />
        </a>
      </div>
    </footer>
  );
};
