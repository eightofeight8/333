import { TranslationSchema } from '../types/portfolio';

export const ru: TranslationSchema = {
  meta: {
    title: 'Портфолио веб-разработчика | Проекты и навыки',
    description: 'Портфолио разработчика: реализованные проекты, стек технологий, контакты.',
  },
  nav: {
    about: 'Обо мне',
    skills: 'Навыки',
    projects: 'Проекты',
    contacts: 'Контакты',
    openMenu: 'Открыть меню',
    closeMenu: 'Закрыть меню',
  },
  controls: {
    switchToDark: 'Переключить на тёмную тему',
    switchToLight: 'Переключить на светлую тему',
    switchLanguage: 'Сменить язык (Switch to English)',
  },
  hero: {
    greeting: 'Привет, я',
    ctaProjects: 'Мои проекты',
    ctaContact: 'Связаться',
  },
  skills: {
    heading: 'Навыки и стек',
    subtitle: 'Технологии, инструменты и библиотеки, которые я использую для разработки',
  },
  projects: {
    heading: 'Мои проекты',
    subtitle: 'Примеры созданных веб-сервисов и приложений',
    sourceCode: 'Код на GitHub',
  },
  contacts: {
    heading: 'Контакты',
    subtitle: 'Открыт для предложений о сотрудничестве и интересных проектов',
    copy: 'Скопировать',
    copied: 'Скопировано!',
  },
  footer: {
    rights: 'Все права защищены.',
    backToTop: 'Наверх',
  },
};
