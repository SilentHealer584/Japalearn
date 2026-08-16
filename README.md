# Japalearn

Japalearn combines adaptive kana practice and practical Japanese vocabulary into one guided learning path.

## Learning path

- Master 10 hiragana to unlock vocabulary cards.
- Master 20 to unlock Word Builder.
- Master 30 to unlock Skill Quiz.
- Master all 46 to unlock the full library and Creator Studio.
- Katakana remains an optional parallel track that awards shared XP.

A character or word is mastered after at least five attempts with 80% recent accuracy.

## Local development

```bash
npm install
npm run dev
```

Run checks with:

```bash
npm test
npm run lint
npm run build
```

## Data and AI

Profiles and progress stay in browser `localStorage`. Settings can export a portable backup or import Japalearn, Kana Master, and Lingo Match backups.

Creator Studio works manually without configuration. To enable Gemini auto-fill, set `GEMINI_API_KEY` in the Vercel project or local environment. The key is only read by the server-side `/api/generate-word` function.
# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `oxlint-tsgolint` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.
