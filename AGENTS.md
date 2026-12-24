# Portfolio 2027 Development Instructions

## Project Stack

- Use Vite, React, and JavaScript. Do not add TypeScript.
- Use Yarn for package management and scripts. Do not use npm or pnpm.
- Use SCSS Modules for component styles. Do not use Tailwind CSS or CSS-in-JS.
- Avoid adding dependencies unless the requested feature needs them and existing browser or project capabilities are insufficient.

## Design System

- Preserve the token hierarchy: Primitive → Semantic → Component.
- Build the design system with CSS Custom Properties and keep token roles clear across layers.
- Support Light and Dark modes through the token system.
- Do not bypass semantic tokens with raw color values in components when a suitable token exists.

## Responsive Breakpoints

Use these viewport widths for Portfolio 2027 responsive layouts.

| Layout | CSS viewport width |
| --- | --- |
| Wide Desktop | `width >= 1600px` |
| Desktop | `1280px <= width < 1600px` |
| Laptop | `1024px <= width < 1280px` |
| Tablet | `768px <= width < 1024px` |
| Mobile | `480px <= width < 768px` |
| Small Mobile | `width < 480px` |

## UI and Interaction

- Prefer modern CSS features for interactions when they fit the design and browser support needs.
- Use JavaScript when the interaction requires behavior CSS cannot provide or when the user requests it.
- Follow the Figma design and the user's supplied interaction references.
- Do not add features, animations, or safety behavior that the user did not request.

## Architecture and Changes

- Follow the existing project structure and conventions where they fit these instructions.
- Discuss major architecture or design-system changes with the user before implementing them.
- Keep changes scoped to the requested work; do not rewrite unrelated source files.
- Do not create Git commits or push changes unless the user explicitly asks.

## Current Project Commands

- `yarn dev` starts the Vite development server.
- `yarn build` creates the production build.
- `yarn lint` runs ESLint.
- `yarn preview` serves the production build locally.

## Current Project Layout

- `src/pages/` contains page-level views.
- `src/components/` contains shared UI and interaction components.
- `src/styles/tokens/` is reserved for design tokens.
- `src/styles/abstracts/` and `src/styles/base/` hold shared SCSS foundations.
- `src/hooks/` and `src/utils/` hold reusable behavior and utilities.
- `src/assets/` contains images, icons, and fonts.

## Image Asset Naming

- Group page-specific images in lowercase kebab-case folders under `src/assets/images/`, such as `hero/`, `showroom/`, and `design-system/`.
- Use lowercase kebab-case filenames that describe the subject and its role, such as `galaxy-z-fold-7-cover.webp` or `color-ramp-blue.png`.
- Add a suffix such as `-dark`, `-mobile`, or `-01` only when it identifies a real variant or sequence.
- Avoid generic names such as `image-01`, `final`, or `new`.
