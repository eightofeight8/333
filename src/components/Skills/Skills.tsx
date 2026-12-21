import React from 'react';
import { Code, Server, Wrench, Layers } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { skillCategories } from '../../data/portfolioData';
import styles from './Skills.module.css';

export const Skills: React.FC = () => {
  const { locale, t } = useLanguage();

  const getCategoryIcon = (id: string) => {
    switch (id) {
      case 'frontend':
        return <Code size={20} className={styles.categoryIcon} aria-hidden="true" />;
      case 'backend':
        return <Server size={20} className={styles.categoryIcon} aria-hidden="true" />;
      case 'tools':
        return <Wrench size={20} className={styles.categoryIcon} aria-hidden="true" />;
      default:
        return <Layers size={20} className={styles.categoryIcon} aria-hidden="true" />;
    }
  };

  return (
    <section className={styles.skillsSection} id="skills" aria-labelledby="skills-heading">
      <div className="container">
        <div className={styles.header}>
          <h2 id="skills-heading" className={styles.heading}>
            {t.skills.heading}
          </h2>
          <div className={styles.divider} aria-hidden="true">
            <span className={styles.dividerDiamond}>◆</span>
          </div>
          <p className={styles.subtitle}>{t.skills.subtitle}</p>
        </div>

        <div className={styles.grid}>
          {skillCategories.map((category) => (
            <div key={category.id} className={styles.card}>
              <div className={styles.cardHeader}>
                {getCategoryIcon(category.id)}
                <h3 className={styles.categoryTitle}>{category.title[locale]}</h3>
              </div>
              <ul className={styles.skillsList}>
                {category.items.map((skill) => (
                  <li key={skill} className={styles.skillBadge}>
                    {skill}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
