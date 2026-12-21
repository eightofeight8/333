Ниже приведена **детальная техническая и функциональная спецификация (Tech Spec)**, составленная специально под цикл работы агента/разработчика в **Antigravity IDE**: с точным стеком, структурой файлов, дизайн-токенами, TypeScript-контрактами, обработкой edge cases и протоколом верификации в терминале и браузере.

---

# Техническая спецификация: Сайт-портфолио (Vite + React + TS)

## 1. Паспорт проекта и стек

* **Режим сборки:** Vite (шаблон `react-ts`).
* **Ядро:** React 18+, TypeScript (`strict: true`).
* **Иконки:** `lucide-react` (единый лёгкий набор иконок для темы, языка, соцсетей, меню).
* **Стилизация:** CSS Modules (`.module.css`) + CSS Custom Properties (`:root` / `[data-theme="dark"]`).
  * *Почему так:* нулевой риск конфликтов версий конфигов (как в Tailwind v3/v4), мгновенное переключение тем через CSS-переменные и предсказуемая изоляция стилей компонентов.
* **Роутинг:** Не требуется (Single Page Application с плавной якорной навигацией `#about`, `#skills`, `#projects`, `#contacts`).

### Обязательные npm-скрипты в `package.json`
```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "lint": "eslint .",
    "preview": "vite preview"
  }
}
```

---

## 2. Целевая файловая структура

Разработчик / агент должен создать проект строго по следующей структуре:

```text
portfolio/
├── index.html                    # Включает анти-FOUC скрипт темы и базовые meta-теги
├── package.json
├── tsconfig.json
├── vite.config.ts
└── src/
    ├── main.tsx                  # Точка входа, оборачивает App в ThemeProvider и LanguageProvider
    ├── App.tsx                   # Композиция секций: Header, main (HeroAbout, Skills, Projects, Contacts), Footer
    ├── assets/
    │   ├── avatar-placeholder.svg       # Локальная SVG-заглушка фото профиля (чтобы не было битых внешних ссылок)
    │   ├── project-1-placeholder.svg    # Локальное превью проекта 1 (16:9)
    │   ├── project-2-placeholder.svg    # Локальное превью проекта 2 (16:9)
    │   └── project-3-placeholder.svg    # Локальное превью проекта 3 (16:9)
    ├── types/
    │   └── portfolio.ts          # Все TypeScript-интерфейсы проекта
    ├── context/
    │   ├── ThemeContext.tsx       # Управление темой (light/dark), localStorage, prefers-color-scheme
    │   └── LanguageContext.tsx    # Управление языком (ru/en), localStorage, перевод UI
    ├── utils/
    │   └── storage.ts            # Безопасные обёртки getItem/setItem с try/catch
    ├── data/
    │   └── portfolioData.ts      # Контентные данные: профиль, навыки, проекты, контакты
    ├── locales/
    │   ├── index.ts              # Экспорт словарей
    │   ├── ru.ts                 # Русский словарь UI
    │   └── en.ts                 # Английский словарь UI
    ├── styles/
    │   ├── variables.css         # Дизайн-токены светлой и тёмной тем
    │   └── global.css            # Reset, типографика, плавный скролл, .container, focus-visible
    └── components/
        ├── Header/
        │   ├── Header.tsx
        │   └── Header.module.css
        ├── HeroAbout/
        │   ├── HeroAbout.tsx
        │   └── HeroAbout.module.css
        ├── Skills/
        │   ├── Skills.tsx
        │   └── Skills.module.css
        ├── Projects/
        │   ├── Projects.tsx
        │   ├── ProjectCard.tsx
        │   └── Projects.module.css
        ├── Contacts/
        │   ├── Contacts.tsx
        │   └── Contacts.module.css
        └── Footer/
            ├── Footer.tsx
            └── Footer.module.css
```

> **Правило для ассетов:** Все изображения по умолчанию должны быть **локальными** (в `src/assets/` и импортироваться через ES `import` или лежать в `public/`), чтобы сборка и браузерная проверка работали автономно без зависимости от внешних CDN.

---

## 3. Дизайн-система, темы и адаптивность

### 3.1. Цветовые токены (`src/styles/variables.css`)
Тема задаётся атрибутом `data-theme="light"` или `data-theme="dark"` на `<html>` (`document.documentElement`).

| Токен | Light (`[data-theme="light"]`, `:root`) | Dark (`[data-theme="dark"]`) | Назначение |
| :--- | :--- | :--- | :--- |
| `--bg-primary` | `#ffffff` | `#0f172a` | Основной фон страницы |
| `--bg-secondary` | `#f8fafc` | `#1e293b` | Фон чередующихся секций / бейджей |
| `--bg-card` | `#ffffff` | `#1e293b` | Фон карточек проектов и контактов |
| `--bg-header` | `rgba(255, 255, 255, 0.85)` | `rgba(15, 23, 42, 0.85)` | Полупрозрачный фон шапки (`backdrop-filter: blur(12px)`) |
| `--text-primary` | `#0f172a` | `#f8fafc` | Заголовки и основной текст (контраст ≥ 4.5:1) |
| `--text-secondary` | `#475569` | `#94a3b8` | Описания, подписи |
| `--accent` | `#2563eb` | `#3b82f6` | Основной акцент (кнопки, ссылки, активные состояния) |
| `--accent-hover` | `#1d4ed8` | `#60a5fa` | Состояние наведения акцента |
| `--accent-contrast` | `#ffffff` | `#ffffff` | Текст внутри акцентных кнопок |
| `--border-color` | `#e2e8f0` | `#334155` | Границы карточек и разделители |
| `--shadow-card` | `0 4px 20px rgba(15, 23, 42, 0.06)` | `0 4px 20px rgba(0, 0, 0, 0.35)` | Тень карточек |

### 3.2. Предотвращение мигания темы (Anti-FOUC) в `index.html`
В `<head>` до загрузки бандла React вставляется синхронный inline-скрипт:
```html
<script>
  (function () {
    try {
      var saved = localStorage.getItem('portfolio_theme');
      var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      var theme = saved === 'light' || saved === 'dark' ? saved : (prefersDark ? 'dark' : 'light');
      document.documentElement.setAttribute('data-theme', theme);
    } catch (e) {}
  })();
</script>
```

### 3.3. Сетка и брейкпоинты
* `.container`: `max-width: 1120px; margin: 0 auto; padding: 0 20px;`
* Отступы секций: `padding: 72px 0` (на мобильных `48px 0`).
* Брейкпоинты:
  * Mobile: `< 640px`
  * Tablet: `640px – 1023px`
  * Desktop: `>= 1024px`
* `scroll-padding-top: 76px` на `html` (чтобы при клике по якорным ссылкам липкий `Header` не перекрывал заголовок секции).

---

## 4. Типы данных и контракты (`src/types/portfolio.ts`)

```ts
export type Theme = 'light' | 'dark';
export type Locale = 'ru' | 'en';

export type LocalizedString = Record<Locale, string>;

export interface ProfileData {
  name: LocalizedString;
  role: LocalizedString;
  bio: LocalizedString;
  location: LocalizedString;
  avatarSrc: string;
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
  imageSrc: string;
  imageAlt: LocalizedString;
  tags: string[];
  liveUrl?: string;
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
```

---

## 5. Спецификация состояния и контекстов

### 5.1. `ThemeContext.tsx`
* **Ключ в `localStorage`:** `'portfolio_theme'`.
* **Начальное значение:** читается из `document.documentElement.getAttribute('data-theme')` или `localStorage` -> `prefers-color-scheme` -> `'light'`.
* **Методы:** `{ theme: Theme, toggleTheme: () => void, setTheme: (t: Theme) => void }`.
* **Побочный эффект при изменении `theme`:**
  1. `document.documentElement.setAttribute('data-theme', theme)`.
  2. `document.documentElement.style.colorScheme = theme` (корректная окраска системных скроллбаров).
  3. Сохранение в `localStorage` через безопасную обёртку `try/catch`.

### 5.2. `LanguageContext.tsx`
* **Ключ в `localStorage`:** `'portfolio_locale'`.
* **Поддерживаемые языки по умолчанию:** `'ru'`, `'en'` (архитектура через `Record<Locale, ...>` позволяет добавить `'uz'` или любой другой язык добавлением одного ключа).
* **Определение языка при инициализации:**
  1. Значение из `localStorage` (если валидно: `'ru' | 'en'`).
  2. Иначе `navigator.language.toLowerCase().startsWith('ru') ? 'ru' : 'en'`.
* **Методы:** `{ locale: Locale, setLocale: (l: Locale) => void, toggleLocale: () => void, t: TranslationSchema }`.
* **Побочный эффект при изменении `locale`:**
  1. `document.documentElement.lang = locale`.
  2. `document.title = translations[locale].meta.title`.
  3. Сохранение в `localStorage`.

### 5.3. Схема словаря переводов (`src/locales/ru.ts` и `en.ts`)
Обязательные ключи:
```ts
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
    liveDemo: string;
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
```

---

## 6. Детальная спецификация компонентов

### 6.1. `Header`
* **Расположение:** `position: sticky; top: 0; z-index: 50; height: 68px; border-bottom: 1px solid var(--border-color)`.
* **Содержимое:**
  * Слева: логотип/имя владельца (`<a href="#top">`), ведёт наверх страницы.
  * По центру / справа (Desktop `>= 768px`): ссылки навигации (`#about`, `#skills`, `#projects`, `#contacts`).
  * Справа (всегда видимы даже на Mobile):
    1. Переключатель языка (кнопка-пилюля `RU / EN` или segmented control с `aria-label` и `aria-pressed`).
    2. Кнопка смены темы (иконка `Sun` в тёмной теме, `Moon` в светлой теме, с динамическим `aria-label`).
    3. На Mobile (`< 768px`): кнопка-бургер для выпадающего меню навигации.
* **Поведение мобильного меню:** закрывается при клике на любую ссылку, при нажатии `Escape` или при переходе в десктопную ширину.

### 6.2. `HeroAbout` (`id="about"`)
* **Макет:** CSS Grid `grid-template-columns: 1.2fr 0.8fr` на Desktop, `1fr` (фото сверху, текст снизу) на Mobile.
* **Левая колонка (Текст):**
  * Приветствие (`t.hero.greeting`), `<h1>` с именем (`profile.name[locale]`), подзаголовок с ролью (`profile.role[locale]`), локация, абзац «О себе» (`profile.bio[locale]`).
  * Группа кнопок CTA: «Мои проекты» (`#projects`) и «Связаться» (`#contacts`).
* **Правая колонка (Фото):**
  * Контейнер `width: clamp(200px, 28vw, 300px); aspect-ratio: 1 / 1; border-radius: 24px` (или `50%`).
  * `<img>` с `object-fit: cover`, `alt={profile.avatarAlt[locale]}`.
  * **Fallback:** состояние `imgError` — если изображение не загрузилось, рендерится стилизованный блок с инициалами или fallback-SVG, чтобы никогда не отображалась системная «битая картинка».

### 6.3. `Skills` (`id="skills"`)
* **Макет:** заголовок секции + подзаголовок, ниже сетка категорий (`grid-template-columns: repeat(auto-fit, minmax(260px, 1fr))`).
* **Карточка категории:** название категории (`category.title[locale]`) + список тегов `<ul><li>` (напр.: `React`, `TypeScript`, `Vite`, `HTML5`, `CSS3`, `Git`, `REST API`, `Figma`).

### 6.4. `Projects` (`id="projects"`)
* **Макет:** адаптивная сетка:
  * Mobile (`< 640px`): `1` колонка (`grid-template-columns: minmax(0, 1fr)`).
  * Tablet (`640px – 1023px`): `2` колонки.
  * Desktop (`>= 1024px`): `3` колонки (для 3+ проектов).
* **Компонент `ProjectCard`:**
  1. Обёртка превью: `aspect-ratio: 16 / 9; overflow: hidden; border-bottom: 1px solid var(--border-color)`.
  2. `<img src={project.imageSrc} alt={project.imageAlt[locale]} loading="lazy" />` с `width: 100%; height: 100%; object-fit: cover;` и плавным `transform: scale(1.03)` при `:hover` карточки.
  3. Тело карточки (`display: flex; flex-direction: column; flex: 1; padding: 20px`):
     * `<h3>` название (`project.title[locale]`).
     * `<p>` краткое описание (`project.description[locale]`).
     * Теги стека (`project.tags`).
     * Футер карточки (прижат вниз через `margin-top: auto`): опциональные кнопки `Demo` (`project.liveUrl`) и `GitHub` (`project.repoUrl`) с `target="_blank" rel="noopener noreferrer"`.
* **Контент-заглушки по умолчанию (`portfolioData.ts`):** минимум **3 проекта** с разными осмысленными названиями, описаниями на RU и EN и отдельными локальными SVG-иллюстрациями.

### 6.5. `Contacts` (`id="contacts"`)
* **Макет:** заголовок секции + сетка контактных карточек (`email`, `telegram`, `github`, `phone` и т.п.).
* **Элемент контакта:**
  * Иконка (`Mail`, `Send`, `Github`, `Phone`).
  * Локализованный заголовок (`Email`, `Telegram`, `GitHub`) и значение (`developer@example.com`, `@username`).
  * Клик по ссылке открывает `mailto:` / `tel:` / внешнюю ссылку.
  * Если `contact.copyable === true` (например, для Email): рядом маленькая кнопка копирования (`navigator.clipboard.writeText`), меняющая иконку/текст на `t.contacts.copied` на `2000ms`.

### 6.6. `Footer`
* Отображает `© {new Date().getFullYear()} {profile.name[locale]}. {t.footer.rights}` и кнопку/ссылку «Наверх» (`#top`).

---

## 7. Крайние случаи (Edge Cases), которые обязан учесть разработчик

1. **Ограниченный `localStorage`:** В приватных вкладках или iframe `window.localStorage` может выбрасывать `SecurityError`. Все чтения/записи выносятся в `src/utils/storage.ts` с `try/catch`.
2. **Узкие экраны (`320px`):** Запрещено использовать жёсткие ширины вроде `minmax(340px, 1fr)` в CSS Grid, так как на экране `320px`–`360px` это вызовет горизонтальный скролл. Использовать `minmax(min(100%, 280px), 1fr)`.
3. **Разная длина текстов на RU и EN:** Русские тексты обычно длиннее английских. Не задавать фиксированную `height` карточкам проектов и кнопкам; использовать `min-height` и `flex: 1`.
4. **Клавиатурная доступность:** Все кнопки переключения темы/языка/копирования — семантические `<button type="button">`, не `<div>`. Все фокусируемые элементы имеют чёткий `:focus-visible`.
5. **Motion sensitivity:** В `global.css` добавить `@media (prefers-reduced-motion: reduce)` для отключения анимаций скролла и hover-зума.

---

## 8. Чеклист выполнения и верификации для агента Antigravity

После написания кода агент **обязан** выполнить следующие шаги проверки перед сдачей результата:

### Шаг 1. Сборка и статический анализ (Terminal)
Выполнить в корне проекта:
1. `npm install`
2. `npm run lint` — ожидается 0 ошибок.
3. `npm run build` — `tsc -b && vite build` завершается с exit code `0`, папка `dist/` создана, нет предупреждений о неразрешённых импортах ассетов.

### Шаг 2. Автоматическая проверка в браузере (Browser Subagent)
Запустить `npm run dev` (или `npm run preview`) и проверить в реальном браузере:
1. **Консоль и сеть:** 0 ошибок в `console.error`, 0 `404` в Network.
2. **Изображения:** для каждого элемента `img` на странице (аватар + 3 проекта) свойство `img.complete === true && img.naturalWidth > 0`.
3. **Смена темы:**
   * Зафиксировать исходный `data-theme` у `<html>` и `getComputedStyle(document.body).backgroundColor`.
   * Кликнуть на кнопку смены темы → убедиться, что `data-theme` инвертировался, фон изменился, `localStorage.getItem('portfolio_theme')` обновился.
   * Выполнить reload страницы → убедиться, что новая тема сохранилась.
4. **Смена языка:**
   * Кликнуть на переключатель языка → убедиться, что изменились `document.documentElement.lang`, заголовок секции «Проекты», описания карточек проектов и пункты меню, а `localStorage.getItem('portfolio_locale')` обновился.
   * Выполнить reload страницы → убедиться, что выбранный язык сохранился.
5. **Адаптивность (Viewport checks):**
   * На `375x812` (Mobile): `document.documentElement.scrollWidth <= document.documentElement.clientWidth` (нет горизонтального скролла), кнопка мобильного меню открывает и закрывает навигацию.
   * На `1280x800` (Desktop): все карточки проектов выстроены в горизонтальную сетку без наложения текста.

---

## 9. Инструкция для владельца по подстановке реальных данных
После принятия работы от разработчика/агента замена заглушек на реальные данные занимает 5 минут и не требует правок в компонентах:
1. Положить своё фото и скриншоты проектов в `src/assets/`.
2. Обновить импорты картинок, имя, био, навыки, проекты и контакты в файле **`src/data/portfolioData.ts`**.
3. При необходимости добавить третий язык (например, `uz`) — расширить тип `Locale = 'ru' | 'en' | 'uz'` в `src/types/portfolio.ts`, добавить файл `src/locales/uz.ts` и заполнить переводы в `portfolioData.ts`.