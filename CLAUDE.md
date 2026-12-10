# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build Commands

| Command | Purpose |
|---------|---------|
| `pnpm dev` | Start dev server (TinaCMS + Next.js Turbopack) |
| `pnpm build` | Production build (TinaCMS + Next.js) |
| `pnpm build-local` | Local build without cloud checks |
| `pnpm lint` | Lint with Biome |
| `pnpm start` | Start production server |

No test framework is configured.

## Local URLs

- `http://localhost:3002` — Website
- `http://localhost:3002/admin` — TinaCMS visual editor
- `http://localhost:4002/altair/` — GraphQL playground

## File Map

**Do not glob/explore to find files.** Use this map. If you need a file not listed here, it is likely in `tina/__generated__/` (auto-generated, never edit) or `node_modules/`.

```
app/
  layout.tsx                          # Root layout: fonts (Instrument Sans + Newsreader), metadata
  page.tsx                            # Home page (server) — fetches page + published posts
  home-client-page.tsx                # Home page (client) — useTina, tells the 3D boxes whether WebGL is available
  not-found.tsx                       # 404 page
  manifest.ts                         # PWA manifest
  posts/[slug]/
    page.tsx                          # Post page (server) — fetches post query, metadata, JSON-LD
    client-page.tsx                   # Post page (client) — reading column
  about/page.tsx, client-page.tsx     # About page: content/pages/about.mdx rendered through the page blocks

components/
  blocks/                             # Page-level block components (Tina page blocks)
    index.tsx                         # Block registry — maps block types to components
    inlay-hero.tsx                    # Signature, three lit plaster niches, vertical side text with parallax
    micro-biome.tsx                   # Biome stage: lazy 3D scene, drag to turn, Blender still fallback
    post-index.tsx                    # Home Thoughts / Portfolio and concepts sections (routes to the two below)
    thought-phone.tsx                 # Thoughts as message threads on CSS phones: mine in front, AIsaac's (AI-written) behind, click to swap
    concept-frame.tsx                 # Concept frames for the home grid: browser window (sites) or print mat
    prose.tsx                         # Text block (heading + rich text) for plain pages like About; exports the shared PROSE styles
    mermaid.tsx                       # Mermaid diagram block
    video.tsx                         # Video embed block
  three/                              # react-three-fiber (v9) pieces; each 3D box draws on its own canvas
    scene-canvas.tsx                  # SceneCanvas: one on-demand <Canvas> per 3D box; eye/sun, redraw triggers, shared soft shadows; CompileFirst (shaders compile before the first draw)
    scene-busy.ts                     # Page-wide "busy" flag so 3D boots and fades take turns (no three.js)
    scene-state.ts                    # Shared state across the canvases (sun direction, viewer eye)
    scene-context.tsx                 # Whether WebGL is available (else the drawn/still fallbacks stay)
    plaster-niche.tsx                 # One recessed niche sized from its DOM box, off-axis camera
    niche-params.ts                   # Shared eye/light/sun values for the 3D niches and their SVG stand-in
    niche.tsx                         # Niche box: its canvas + SVG stand-in handoff (used by the hero); a baked still on touch devices
    niche-sketch.tsx                  # SVG drawing of a niche from the same projection + light (pre-3D / no-WebGL)
    cactus.tsx                        # Clay cactus glTF (public/models/cactus.glb)
    micro-biome-scene.tsx             # Biome glTF, procedural idle animation by node name, drag spring
  layout/
    layout.tsx                        # Site shell (global query, header, footer, smooth scroll)
    layout-context.tsx                # LayoutContext provider (global settings)
    smooth-scroll.tsx                 # Lenis root (off for reduced motion)
    nav/header.tsx                    # Small signature link (hidden on home)
    nav/footer.tsx                    # Footer with links
  ui/
    signature.tsx                     # Traced handwritten signature SVG with wipe-in
    carved-rule.tsx                   # Carved line across the page (under a post's byline, above the footer), the hero's side lines laid flat
    button.tsx, breakpoint-indicator.tsx
  mdx-components.tsx                  # MDX renderers (code blocks, blockquotes, mermaid, video)
  mermaid-renderer.tsx                # Client-side mermaid rendering
  error-boundary.tsx, icon.tsx, raw-renderer.tsx
  shared/theme.ts                     # Theme utilities

art/                                  # Blender sources (cactus.blend, micro-biome.blend, robot.blend for the AI avatar); build-favicon.py (favicons from the signature's hat); bake-niches.py (the hero niche stills for touch devices)
public/models/                        # Exported glTF (Draco); decoder self-hosted in public/draco/
public/images/3d/                     # Blender stills used as fallbacks; niche-*.webp baked from the 3D rooms

content/                              # CMS-managed content (TinaCMS edits these)
  posts/*.mdx                         # Blog posts (MDX)
  pages/home.mdx                      # Home page block order (inlayHero, microBiome, postIndex)
  authors/*.md                        # Author profiles
  tags/*.mdx                          # Tag definitions
  global/index.json                   # Site-wide config (site name/tagline, header, footer, theme)

tina/
  config.tsx                          # Main TinaCMS configuration
  collection/post.tsx                 # Post collection schema
  collection/page.ts                  # Page collection schema (block-based)
  collection/author.ts                # Author collection schema
  collection/tag.ts                   # Tag collection schema
  collection/global.ts                # Global settings schema
  fields/color.tsx                    # Custom color picker field
  fields/icon.tsx                     # Custom icon picker field
  queries/*.gql                       # GraphQL query/fragment definitions
  __generated__/                      # AUTO-GENERATED — never edit

lib/utils.ts                          # Utility functions (cn, SITE_URL, etc.)
styles.css                            # Global styles (Tailwind CSS 4, plaster palette tokens)
next.config.ts                        # Next.js config
biome.json                            # Biome linter/formatter config
```

## Where to Look

| Task | Start here |
|------|-----------|
| Change post rendering/layout | `app/posts/[slug]/client-page.tsx` |
| Change home page layout | `content/pages/home.mdx` (block order), `components/blocks/*` |
| Edit the niches / lighting | `components/three/plaster-niche.tsx`, `components/three/scene-canvas.tsx`, then re-run `art/bake-niches.py` for the touch stills |
| Edit the 3D models | `art/*.blend` in Blender, re-export to `public/models/` (Draco) and re-render the still in `public/images/3d/` |
| Add/change an MDX component | `components/mdx-components.tsx` + template in `tina/collection/post.tsx` |
| Add a page block type | `tina/collection/page.ts` (schema) + `components/blocks/` (renderer) + `components/blocks/index.tsx` (registry) |
| Change header/footer/nav | `components/layout/nav/header.tsx` or `footer.tsx` |
| Change site-wide settings | `content/global/index.json` (values), `tina/collection/global.ts` (schema) |
| Change TinaCMS schema | `tina/collection/*.ts` — then run `pnpm dev` to regenerate types |
| Add a new post | Create `.mdx` file in `content/posts/` |
| Change styles/theme | `styles.css` (global), `components/shared/theme.ts` (theme utils) |

## Architecture

**TinaCMS + Next.js 15 App Router** blog with server/client split pattern for visual editing.

### Server/Client Split (Core Pattern)

Every page follows this structure:

```
app/posts/[slug]/
  page.tsx           # Server component — fetches data via client.queries.xxx()
  client-page.tsx    # Client component — renders with useTina() hook
```

**Server component** (`page.tsx`): Calls `client.queries.xxx()`, destructures `{ query, data, variables }`, passes all three to the client component. Handle errors with `notFound()`.

**Client component** (`client-page.tsx`): Marked `"use client"`. Uses `useTina({ query, data, variables })` for live editing. Add `data-tina-field={tinaField(obj, 'fieldName')}` to every editable element.

### One responsive site

There is no separate mobile tree; every page is a single responsive layout.

### 3D

Each 3D element (the three hero niches, the micro-biome) draws on its own small canvas inside its DOM box (`SceneCanvas` in `components/three/scene-canvas.tsx`), so it scrolls natively with the page. Don't go back to one fixed canvas with drei `<View>`: on iPhones the page scrolls on its own thread and a fixed canvas trails it, so the 3D jumps. Canvases render on demand (scroll, resize, layout shifts, wake-ups); animated scenes call `invalidate()` while on screen, and no `useFrame` may use a positive priority (that turns off R3F's own rendering). drei's `SoftShadows` patches a global shader chunk, so only one canvas mounts it and all use `shadows='basic'`. Touch devices (`pointer: coarse`) show baked stills of the hero niches instead (`art/bake-niches.py`): the rooms' perspective follows the scroll, which still jitters there even on per-box canvases. The micro-biome stays live everywhere: its camera ignores the scroll position, so it opts out of scroll redraws (`followScroll={false}`), idles at about 30fps and only runs at full rate while dragged. On the home page the 3D only boots once the hero signature has finished writing (`app/home-client-page.tsx`): the signature animates on the main thread and three.js starting mid-stroke makes it stutter. Booting a canvas compiles its shaders, which freezes the page for up to a second or two when the browser's shader cache is cold, so every scene ends its Suspense boundary with `<CompileFirst />` (the canvas draws nothing until `compileAsync` reports the shaders ready) and boots and fades take turns through `scene-busy.ts`: the three niches hand over together once all have drawn, and the micro-biome waits until that fade is done. What still blocks is the cactus's and biome's reflection map (`studio-environment.tsx`, PMREM has no async path) and the biome's outline and contact-shadow passes. Next 15's App Router runs React 19 internally, so react-three-fiber must stay on v9 / drei v10 (v8 crashes) even though package.json lists React 18; the peer warnings are expected.

### TinaCMS Collections

Schema defined in `tina/collection/`. Five collections:

| Collection | Path | Format |
|-----------|------|--------|
| post | `content/posts` | MDX |
| page | `content/pages` | MDX (block-based) |
| author | `content/authors` | MD |
| tag | `content/tags` | MDX |
| global | `content/global` | JSON (header, footer, theme) |

Types are auto-generated in `tina/__generated__/` — never edit these files. Import types like:

```typescript
import { PostQuery, PostQueryVariables } from '@/tina/__generated__/types';
```

### Content Rendering

Use `TinaMarkdown` for rich-text fields, passing the centralized `components` from `@/components/mdx-components`. Code blocks with `lang: 'mermaid'` render as Mermaid diagrams; all others use Shiki syntax highlighting.

### Global Settings

Site-wide config (header nav, footer social links, theme colors, font, dark mode) lives in `content/global/index.json`. Accessed via `LayoutContext` provider in `components/layout/`.

## Coding Standards

- **Formatter/Linter**: Biome — 2-space indent, 160-char line width, single quotes, always semicolons
- **Path alias**: `@/*` maps to project root
- **Node version**: v22 (see `.nvmrc`)
- **Package manager**: pnpm
- **Naming**: Files in kebab-case, components in PascalCase, fields in camelCase
- **Styling**: Tailwind CSS 4 with oklch CSS variables (plaster palette). Light only.

## Key Patterns

### Adding a New Page

1. Create server `page.tsx` that fetches via `client.queries.xxx()`
2. Create `client-page.tsx` with `"use client"`, `useTina()`, and `tinaField()` attributes
3. Always pass `{ query, data, variables }` — all three — from server to client

### Adding a New MDX Component

1. Define the template in the collection schema (`tina/collection/post.tsx` or `page.ts`)
2. Add the renderer in `components/mdx-components.tsx`
3. Type the component props in the `Components<{...}>` generic

### Anti-Patterns

- Never call `client.queries.*()` in client components
- Never use string literals for `data-tina-field` — use `tinaField()` helper
- Never omit `variables` when passing query results to client
- Never edit files in `tina/__generated__/`

## Environment Variables

```
NEXT_PUBLIC_TINA_CLIENT_ID   # TinaCMS project ID
TINA_TOKEN                    # TinaCMS auth token
NEXT_PUBLIC_TINA_BRANCH      # Git branch for content
```

Copy `.env.example` to `.env` and fill in values from [app.tina.io](https://app.tina.io).
