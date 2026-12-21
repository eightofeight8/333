import {
  ProfileData,
  SkillCategory,
  ProjectItem,
  ContactItem,
} from '../types/portfolio';

import project1Screenshot from '../assets/feng_shui.png';
import project2Screenshot from '../assets/spirit.png';
import project3Screenshot from '../assets/todo.png';
import keril from '../assets/keril.jpg';

export const profileData: ProfileData = {
  name: {
    ru: 'Тигран',
    en: 'Tigran',
  },
  role: {
    ru: 'Frontend Разработчик',
    en: 'Frontend Developer',
  },
  bio: {
    ru: 'Создаю современные, быстрые и удобные веб-приложения. Фокусируюсь на чистой архитектуре, отзывчивом интерфейсе и высоком качестве кода.',
    en: 'Building modern, fast, and accessible web applications. Focused on clean architecture, responsive UX, and high code quality.',
  },
  location: {
    ru: 'Ташкент, Узбекистан',
    en: 'Tashkent, Uzbekistan',
  },
  avatarSrc: keril,
  avatarAlt: {
    ru: 'Фото профиля',
    en: 'Profile photo',
  },
};

export const skillCategories: SkillCategory[] = [
  {
    id: 'frontend',
    title: {
      ru: 'Frontend & UI',
      en: 'Frontend & UI',
    },
    items: [
      'React',
      'TypeScript',
      'JavaScript (ES6+)',
      'HTML5 / CSS3',
      'CSS Modules',
      'Vite / Next.js',
      'Redux Toolkit / Zustand',
    ],
  },
  {
    id: 'tools',
    title: {
      ru: 'Инструменты & Стек',
      en: 'Tools & Ecosystem',
    },
    items: [
      'Git / GitHub',
      'Figma',
      'VS Code',
      'npm / pnpm',
      'CI / CD',
    ],
  },
];

export const projectItems: ProjectItem[] = [
  {
    id: 'project-1',
    title: {
      ru: 'Онлайн-платформа покупки Feng Shui',
      en: 'Feng Shui Shopping Platform',
    },
    description: {
      ru: 'Платформа для покупки товаров Feng Shui с удобным интерфейсом и быстрым поиском.',
      en: 'Platform for purchasing Feng Shui products with a user-friendly interface and fast search.',
    },
    imageSrc: project1Screenshot,
    tags: ['HTML', 'CSS'],
    repoUrl: 'https://github.com/eightofeight8/Feng-Shui.git',
  },
  {
    id: 'project-2',
    title: {
      ru: 'Онлайн-магазин парфюмерии Spirit',
      en: 'Spirit Perfume Online Store',
    },
    description: {
      ru: 'Быстрый интернет-магазин с каталогом товаров Spirit, мгновенным поиском, фильтрацией по категориям, корзиной и оформлением заказа.',
      en: 'Fast online store with Spirit product catalog, instant search, category filtering, shopping cart, and checkout process.',
    },
    imageSrc: project2Screenshot,
    tags: ['HTML', 'CSS'],
    repoUrl: 'https://github.com/eightofeight8/perfume-line.git',
  },
  {
    id: 'project-3',
    title: {
      ru: 'Замечательный менеджер задач',
      en: 'Awesome Task Manager',
    },
    description: {
      ru: 'Превратите хаос из идей и планов в понятный пошаговый план. Фиксируйте задачи за секунду, расставляйте приоритеты и закрывайте цели без лишнего стресса.',
      en: 'Turn chaos of ideas and plans into a clear step-by-step plan. Capture tasks in seconds, prioritize, and achieve goals without unnecessary stress.',
    },
    imageSrc: project3Screenshot,
    tags: ['React', 'HTML', 'CSS Modules', 'JavaScript'],
    repoUrl: 'https://github.com/eightofeight8/todo',
  },
];

export const contactItems: ContactItem[] = [
  {
    id: 'email',
    type: 'email',
    label: {
      ru: 'Электронная почта',
      en: 'Email',
    },
    displayValue: 'em0k1d1k20070@gmail.com',
    href: 'mailto:em0k1d1k20070@gmail.com',
    copyable: true,
  },
  {
    id: 'telegram',
    type: 'telegram',
    label: {
      ru: 'Telegram',
      en: 'Telegram',
    },
    displayValue: '@memorybuild',
    href: 'https://t.me/memorybuild',
  },
  {
    id: 'github',
    type: 'github',
    label: {
      ru: 'GitHub',
      en: 'GitHub',
    },
    displayValue: 'github.com/eightofeight8',
    href: 'https://github.com/eightofeight8',
  },
];
