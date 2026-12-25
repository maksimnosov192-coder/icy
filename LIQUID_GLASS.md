# ICY · Liquid Glass visual layer

Source-only rollback: `rollback-before-liquid-glass.zip` (before the redesign).
Restore only in a separate directory for comparison; preserve current user data.

New files: liquid-glass.css, components/ui/glass-selection.tsx.
Modified: main.tsx, Sidebar.tsx, Tests.tsx, components/ui/liquid-glass-tab-bar.tsx.
No profile, vocabulary, attempts, timers, recording or content schemas changed.

React 19 / Tailwind 4 match the reference requirements. The reference additionally
requires UI SDK packages and a WebGL renderer. No additional dependencies installed:
ICY uses an original CSS optical material, native accessible controls and an original
critically damped spring (400 stiffness / 40 damping). It retargets from its current
position and velocity, stops at rest, observes real control dimensions and respects
reduced motion. This is a web adaptation, not Apple's native optical renderer or an
exact implementation of the reference's WebGL refraction.

Glass is limited to navigation, toolbars, controls and dialogs. Reading documents,
questions, writing and learning cards are solid. Original mascot and accent font kept.
Fallbacks: reduced transparency, increased contrast, unsupported backdrop-filter.
Legacy styles are unlayered and use !important; repeated :root in the final stylesheet
intentionally wins their specificity without changing legacy layout and breakpoints.

References, reviewed 2026-12-23 (reference only; no source code copied):
- https://developer.apple.com/documentation/technologyoverviews/liquid-glass
- https://github.com/bilalgursen/liquid-glass (MIT)
- https://liquidglass.onemorethink.dev/
- https://github.com/seunghan91/ios26-design-system
No copied code means no new third-party license attribution is required.
Existing font and Lexio license notices are preserved in public/licenses.

Validation:
- TypeScript --noEmit and Vite production build pass.
- Chromium: main entry 8765, dashboard, catalog, Cambridge selection; mobile 390×844.
- Isolated origin 8766: all four test sections, part navigation, finish confirmation,
  results; Writing response saved; Listening full MP3 loads (readyState 4).
- Vocabulary: add resilient/стойкий, repeat, error feedback, exit/save (isolated profile).
- Safari: registration form, main page and catalog render; navigation works.
- Racing: ready screen and microphone settings inspected; actual mic not enabled.
- Not verified: real microphone capture/download, real iPhone Safari, live EN/KZ
  switching (language controls are hidden in the current product), disabled lessons.
- No dedicated settings route exists; current in-game settings receive the material.
- Source-only rollback remains alongside this file. No deployment/push performed.
