import React, { useState } from 'react';
import { ArrowRight, Mail, MapPin, User } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { profileData } from '../../data/portfolioData';
import styles from './HeroAbout.module.css';

export const HeroAbout: React.FC = () => {
  const { locale, t } = useLanguage();
  const [imgError, setImgError] = useState(false);

  const hasAvatar = Boolean(profileData.avatarSrc) && !imgError;

  return (
    <section className={styles.heroSection} id="about" aria-labelledby="hero-title">
      <div className={`container ${styles.heroContainer}`}>
        <div className={styles.textColumn}>
          <div className={styles.greetingBadge}>
            <span className={styles.ornamentMark} aria-hidden="true">✦</span>
            <span className={styles.greetingText}>{t.hero.greeting}</span>
          </div>

          <h1 id="hero-title" className={styles.name}>
            {profileData.name[locale]}
          </h1>

          <p className={styles.role}>{profileData.role[locale]}</p>

          {profileData.location[locale] && (
            <div className={styles.location}>
              <MapPin size={16} className={styles.locationIcon} aria-hidden="true" />
              <span>{profileData.location[locale]}</span>
            </div>
          )}

          <p className={styles.bio}>{profileData.bio[locale]}</p>

          <div className={styles.ctaGroup}>
            <a href="#projects" className={styles.primaryBtn}>
              <span>{t.hero.ctaProjects}</span>
              <ArrowRight size={17} aria-hidden="true" />
            </a>
            <a href="#contacts" className={styles.secondaryBtn}>
              <Mail size={17} aria-hidden="true" />
              <span>{t.hero.ctaContact}</span>
            </a>
          </div>
        </div>

        <div className={styles.avatarColumn}>
          <div className={styles.avatarFrame}>
            <div className={styles.avatarWrapper}>
              {hasAvatar ? (
                <img
                  src={profileData.avatarSrc}
                  alt={profileData.avatarAlt[locale]}
                  className={styles.avatarImg}
                  onError={() => setImgError(true)}
                />
              ) : (
                <div className={styles.avatarPlaceholder} role="img" aria-label={profileData.avatarAlt[locale]}>
                  <div className={styles.placeholderIconWrapper}>
                    <User size={56} className={styles.userIcon} aria-hidden="true" />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
