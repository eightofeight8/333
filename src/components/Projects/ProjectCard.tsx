import React from 'react';
import { Code2 } from 'lucide-react';
import { GithubIcon } from '../Icons/BrandIcons';
import { ProjectItem } from '../../types/portfolio';
import { useLanguage } from '../../context/LanguageContext';
import styles from './Projects.module.css';

interface ProjectCardProps {
  project: ProjectItem;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({ project }) => {
  const { locale, t } = useLanguage();

  return (
    <article className={styles.card}>
      {project.imageSrc ? (
        <div className={styles.previewWrapper}>
          <img
            src={project.imageSrc}
            alt={project.imageAlt?.[locale] || project.title[locale]}
            loading="lazy"
            className={styles.previewImg}
          />
        </div>
      ) : (
        <div className={styles.previewPlaceholder}>
          <div className={styles.placeholderBody}>
            <div className={styles.placeholderIconWrapper}>
              <Code2 size={30} className={styles.placeholderIcon} aria-hidden="true" />
            </div>
            <span className={styles.placeholderTag}>
              {project.tags[0] || 'Web App'}
            </span>
          </div>
        </div>
      )}

      <div className={styles.cardBody}>
        <h3 className={styles.projectTitle}>{project.title[locale]}</h3>

        <p className={styles.projectDescription}>{project.description[locale]}</p>

        <div className={styles.tagsWrapper}>
          {project.tags.map((tag) => (
            <span key={tag} className={styles.tagBadge}>
              {tag}
            </span>
          ))}
        </div>

        {project.repoUrl && (
          <div className={styles.cardFooter}>
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.actionBtnOutline}
              aria-label={`${t.projects.sourceCode}: ${project.title[locale]}`}
            >
              <GithubIcon size={16} aria-hidden="true" />
              <span>{t.projects.sourceCode}</span>
            </a>
          </div>
        )}
      </div>
    </article>
  );
};
