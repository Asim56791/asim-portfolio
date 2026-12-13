# Asim Waqar Portfolio — Design System

Adapted from the UI UX Pro Max editorial/minimal portfolio search and the user’s explicit brand palette. The supplied reference uses an oversized portrait and name composition, compact navigation, and distinct editorial sections; this system translates that visual scale to a white and navy palette.

## Visual direction
- Editorial minimalism with a portrait-led, asymmetrical hero and generous whitespace.
- Clear, high-contrast type hierarchy; compact mono labels; sharp section rules.
- Blue-on-white canvas with a single deep navy contact chapter.
- Use motion for cursor proximity, image depth, and transitions; keep all copy readable without animation.
- Project previews are replaceable CSS artwork until real screenshots and URLs are supplied.

## Theme tokens
The CSS variables in `src/styles.css` are the only color source. Components must use semantic tokens.

| Token | Value | Use |
| --- | --- | --- |
| `--background` | `#FFFFFF` | Page canvas |
| `--navy` | `#102A56` | Primary brand and headings |
| `--accent` | `#2563EB` | Links, active details, progress |
| `--soft` | `#F3F7FF` | Soft surfaces |
| `--divider` | `#DCE6FA` | Borders and rules |
| `--deep` | `#0A1B3D` | Dark contact section |
| `--text` | `#111827` | Main body text |
| `--muted` | `#596175` | Secondary text |

## Type
- Display and body: Manrope, 400–800.
- Metadata: DM Mono, 400–500.
- Fluid display sizing with `clamp`; body copy constrained to readable measures.

## Motion
- Central interaction timings, spring profiles and stagger delays live in `src/motionConfig.ts`; CSS transition and easing variables are defined once in the `:root` token block in `src/styles.css`.
- Reveal once on viewport entry; pointer parallax and tilt only for fine pointers.
- Use `MotionConfig reducedMotion="user"` and CSS reduced-motion fallbacks.
- No scroll hijacking; native anchor navigation stays available.
- Use transform and opacity for interaction effects; avoid mouse-position React renders.

## Content model
Navigation, projects, expertise, skills, experience, services, and replacement-ready copy live in `src/data.ts`. Project URLs remain absent until the owner supplies verified links.

## Accessibility and contrast
- Keyboard focus is visible; mobile menu exposes expanded state and Escape dismissal.
- Hero image has descriptive alternative text; decorative shapes are hidden.
- `--muted` contrast on white is 6.19:1 and on `--soft` 5.77:1; both exceed 4.5:1.
- White on `--navy` is 14.12:1; white on `--deep` is 16.98:1; white on `--accent` is 5.17:1.
