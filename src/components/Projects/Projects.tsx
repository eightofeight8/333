import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { projectItems } from '../../data/portfolioData';
import { ProjectCard } from './ProjectCard';
import styles from './Projects.module.css';

export const Projects: React.FC = () => {
  const { t } = useLanguage();

  return (
    <section className={styles.projectsSection} id="projects" aria-labelledby="projects-heading">
      <div className="container">
        <div className={styles.header}>
          <h2 id="projects-heading" className={styles.heading}>
            {t.projects.heading}
          </h2>
          <div className={styles.divider} aria-hidden="true">
            <span className={styles.dividerDiamond}>◆</span>
          </div>
          <p className={styles.subtitle}>{t.projects.subtitle}</p>
        </div>

        <div className={styles.grid}>
          {projectItems.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </div>
    </section>
  );
};
