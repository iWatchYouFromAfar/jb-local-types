# TS Library Starter

Минималистичный pnpm-monorepo шаблон для публикуемых TypeScript-библиотек: ESM-билд через
`tsdown`, `vitest`, строгий TS, проверка публикации (`attw` + `publint`), авто-changelog
(`changelogen`), git-hooks (`.githooks/`), playground через Vite.

## Структура

```
.
├── packages/name/                          # публикуемая библиотека
│   ├── src/index.ts
│   ├── package.json                        # @your-package/name
│   ├── tsconfig.json                       # extends ../../tsconfig.base.json
│   ├── tsdown.config.ts                    # ESM-only, .mjs + .d.ts
│   └── .changelogenrc.json
├── playground/                             # песочница, импортит либу через Vite-alias на src
├── .githooks/                              # pre-commit, commit-msg
├── scripts/release-beta.sh
├── tsconfig.base.json                      # strict + строгие проверки
├── commitlint.config.js
└── pnpm-workspace.yaml
```

## Первичная настройка

1. `pnpm install` — поставит зависимости и через `prepare`-скрипт настроит `git config core.hooksPath .githooks`.
2. Переименуйте `new URL('../packages/name/src/index.ts', import.meta.url)` в `name/playground/vite.config.ts`.
3. Переименуйте `@your-package/name` (в `packages/name/package.json` и `playground/package.json`).
4. Заполни `repository.url`, `author` в `packages/name/package.json` — changelogen берёт оттуда ссылки в CHANGELOG.
5. Переименуйте директорию `packages/name/` под реальное имя пакета.

## Разработка

| Команда                                                | Что делает                                                                                         |
| ------------------------------------------------------ | -------------------------------------------------------------------------------------------------- |
| `pnpm dev`                                             | watch-сборка либы (`tsdown --watch`).                                                              |
| `pnpm playground`                                      | запускает Vite-песочницу. Алиас на `packages/name/src/index.ts` — правки в либе видны без ребилда. |
| `pnpm build`                                           | прод-сборка либы в `packages/name/dist/`.                                                          |
| `pnpm typecheck`                                       | `tsc --noEmit` по всем пакетам.                                                                    |
| `pnpm test` / `pnpm test:watch` / `pnpm test:coverage` | vitest.                                                                                            |
| `pnpm prettier` / `pnpm prettier:check`                | форматирование/проверка.                                                                           |

## Git-hooks

Подключены через `core.hooksPath = .githooks`. Авто-настройка через `prepare`-скрипт после
`pnpm install`.

- **`pre-commit`** — `pnpm exec lint-staged && pnpm typecheck`. Прогоняет prettier на staged-файлах + типечек по workspace.
- **`commit-msg`** — `pnpm exec commitlint --edit "$1"`. Сообщение должно соответствовать [conventional commits](https://www.conventionalcommits.org/): `feat: …`, `fix: …`, `chore: …`, `docs: …`, `refactor: …`, `perf: …`, `build: …`. Это важно — changelogen строит CHANGELOG из этих типов.

Ручной запуск без коммита:

```sh
echo "feat: add foo" | pnpm exec commitlint
git add -A && pnpm exec lint-staged
```

## Проверка публикации

| Команда              | Что делает                                                                                                         |
| -------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `pnpm check:publish` | Билдит, затем `attw --pack . --profile esm-only` (валидация типов/exports) + `publint` (валидация `package.json`). |

`prepublishOnly` в пакете гоняет `attw` + `publint` автоматически перед каждым `pnpm publish` — это страховка для release-флоу.

## Релизы

Базируется на [`changelogen`](https://github.com/unjs/changelogen) — версии и changelog
генерируются из conventional commits.

| Команда             | Что делает                                                                                                                                                                                                                                                                              |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm changelog`    | Превью changelog в stdout (без записи в файл).                                                                                                                                                                                                                                          |
| `pnpm release`      | Билд → бамп версии (по типам коммитов) → запись `CHANGELOG.md` → коммит `chore(release): vX.Y.Z` → тег → push → `pnpm publish` под `latest`.                                                                                                                                            |
| `pnpm release:beta` | Публикует beta-версию **без следов в Git**: вычисляет `<base>-beta.<git-sha>`, делает `npm version --no-git-tag-version`, публикует под dist-тегом `beta`, и в `trap`-finally откатывает `package.json` через `git checkout`. Установка пользователем: `npm i @your-package/name@beta`. |

Бамп:

- `feat:` → minor
- `fix:`/`perf:`/`refactor:` → patch
- `feat!:` или `BREAKING CHANGE:` в теле — major

Маппинг и шаблон commit-msg задаются в `packages/name/.changelogenrc.json`.

**Перед первым релизом:**

1. `npm login` (или настроить `NPM_TOKEN` в CI).
2. Убедиться, что `repository.url` валидный (не плейсхолдер) — иначе publint предупредит.
3. Проверить, что `publishConfig.access: "public"` стоит для scoped-пакета (уже есть в шаблоне).

## TypeScript

`tsconfig.base.json` включает строгий набор:

- `strict`, `noUncheckedIndexedAccess`
- `exactOptionalPropertyTypes`
- `noImplicitOverride`
- `noPropertyAccessFromIndexSignature`
- `verbatimModuleSyntax`

- Target — ES2024, module resolution — `bundler`.

Каждый пакет имеет свой `tsconfig.json`, который `extends` базовый. Инкрементальная сборка
кэшируется в `node_modules/.cache/tsbuildinfo`.
