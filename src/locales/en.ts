import { TranslationSchema } from '../types/portfolio';

export const en: TranslationSchema = {
  meta: {
    title: 'Web Developer Portfolio | Projects & Skills',
    description: 'Developer portfolio: featured projects, technical stack, and contact information.',
  },
  nav: {
    about: 'About',
    skills: 'Skills',
    projects: 'Projects',
    contacts: 'Contacts',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
  },
  controls: {
    switchToDark: 'Switch to dark theme',
    switchToLight: 'Switch to light theme',
    switchLanguage: 'Change language (Переключить на русский)',
  },
  hero: {
    greeting: "Hi, I'm",
    ctaProjects: 'My Projects',
    ctaContact: 'Get in Touch',
  },
  skills: {
    heading: 'Skills & Technologies',
    subtitle: 'The tech stack and tools I use to build scalable products',
  },
  projects: {
    heading: 'My Projects',
    subtitle: 'Selected examples of web applications and services',
    sourceCode: 'Source Code',
  },
  contacts: {
    heading: 'Contact Me',
    subtitle: "I'm open to job opportunities, consulting, and ambitious collaborations",
    copy: 'Copy',
    copied: 'Copied!',
  },
  footer: {
    rights: 'All rights reserved.',
    backToTop: 'Back to top',
  },
};
