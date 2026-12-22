# ICY · IELTS

Сайт для подготовки к IELTS: недельный план, словарь, учебные материалы, игры и практика Reading, Listening, Writing и Speaking.

## Запуск

Нужен Node.js 22.12+ (или актуальная LTS-версия).

```sh
npm ci
npm run dev -- --host 127.0.0.1
```

## Сборка

```sh
npm run build
npx vite preview
```

Готовый сайт находится в `dist/`. Это статическое приложение, серверная база данных не требуется. Ответы, прогресс и настройки сохраняются в браузере; записи Speaking — локально в IndexedDB. Для микрофона нужен HTTPS или localhost и разрешение пользователя.

## Содержимое

- `NewHome.tsx` — главная страница и недельный календарь.
- `Tests.tsx`, `Reading.tsx`, `InlineQuestions.tsx` — каталог тестов и ответы внутри заданий.
- `Writing.tsx`, `Speaking.tsx` — письменные задания и запись голоса.
- `Vocabulary.tsx`, `TestWords.tsx` — словарь и добавление слов из тестов.
- `public/listening/` — аудиозаписи Listening.
- `components/ui/`, `lib/` — общие компоненты.

Текущая версия включает Cambridge IELTS 21 Reading 2–4 и Listening, Writing, Speaking 3–4. План на главной и показатели подготовки пока демонстрационные. Материалы Cambridge не лицензируются этим репозиторием; права остаются у их правообладателей.
