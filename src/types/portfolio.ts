export type Theme = 'light' | 'dark';
export type Locale = 'ru' | 'en';

export type LocalizedString = Record<Locale, string>;

export interface ProfileData {
  name: LocalizedString;
  role: LocalizedString;
  bio: LocalizedString;
  location: LocalizedString;
  avatarSrc?: string;
  avatarAlt: LocalizedString;
}

export interface SkillCategory {
  id: string;
  title: LocalizedString;
  items: string[];
}

export interface ProjectItem {
  id: string;
  title: LocalizedString;
  description: LocalizedString;
  imageSrc?: string;
  imageAlt?: LocalizedString;
  tags: string[];
  repoUrl?: string;
}

export type ContactType = 'email' | 'telegram' | 'github' | 'linkedin' | 'phone';

export interface ContactItem {
  id: string;
  type: ContactType;
  label: LocalizedString;
  displayValue: string;
  href: string;
  copyable?: boolean;
}

export interface TranslationSchema {
  meta: {
    title: string;
    description: string;
  };
  nav: {
    about: string;
    skills: string;
    projects: string;
    contacts: string;
    openMenu: string;
    closeMenu: string;
  };
  controls: {
    switchToDark: string;
    switchToLight: string;
    switchLanguage: string;
  };
  hero: {
    greeting: string;
    ctaProjects: string;
    ctaContact: string;
  };
  skills: {
    heading: string;
    subtitle: string;
  };
  projects: {
    heading: string;
    subtitle: string;
    sourceCode: string;
  };
  contacts: {
    heading: string;
    subtitle: string;
    copy: string;
    copied: string;
  };
  footer: {
    rights: string;
    backToTop: string;
  };
}
