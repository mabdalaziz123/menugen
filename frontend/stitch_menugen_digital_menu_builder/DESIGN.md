---
name: Culinary Tech Modernist
colors:
  surface: '#faf8ff'
  surface-dim: '#d2d9f4'
  surface-bright: '#faf8ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f2f3ff'
  surface-container: '#eaedff'
  surface-container-high: '#e2e7ff'
  surface-container-highest: '#dae2fd'
  on-surface: '#131b2e'
  on-surface-variant: '#594139'
  inverse-surface: '#283044'
  inverse-on-surface: '#eef0ff'
  outline: '#8d7168'
  outline-variant: '#e1bfb5'
  surface-tint: '#ab3500'
  primary: '#ab3500'
  on-primary: '#ffffff'
  primary-container: '#ff6b35'
  on-primary-container: '#5f1900'
  inverse-primary: '#ffb59d'
  secondary: '#831ada'
  on-secondary: '#ffffff'
  secondary-container: '#9e41f5'
  on-secondary-container: '#fffbff'
  tertiary: '#ba0060'
  on-tertiary: '#ffffff'
  tertiary-container: '#ff609b'
  on-tertiary-container: '#670032'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffdbd0'
  primary-fixed-dim: '#ffb59d'
  on-primary-fixed: '#390c00'
  on-primary-fixed-variant: '#832600'
  secondary-fixed: '#f0dbff'
  secondary-fixed-dim: '#ddb8ff'
  on-secondary-fixed: '#2c0051'
  on-secondary-fixed-variant: '#6800b4'
  tertiary-fixed: '#ffd9e2'
  tertiary-fixed-dim: '#ffb1c7'
  on-tertiary-fixed: '#3f001c'
  on-tertiary-fixed-variant: '#8e0048'
  background: '#faf8ff'
  on-background: '#131b2e'
  surface-variant: '#dae2fd'
  surface-subtle: '#f5f3ff'
  appetite-orange: '#ff6b35'
  hospitality-purple: '#9333ea'
  accent-pink: '#db2777'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 64px
    fontWeight: '800'
    lineHeight: 72px
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Inter
    fontSize: 40px
    fontWeight: '800'
    lineHeight: 48px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-bold:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0.05em
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 8px
  container-max: 1280px
  gutter: 24px
  section-padding-desktop: 120px
  section-padding-mobile: 64px
---

## Brand & Style

The design system is engineered for a high-end, digital-first culinary experience. It balances the precision of a SaaS platform with the sensory appeal of a premium restaurant. The target audience includes restaurateurs and hospitality groups who value efficiency without sacrificing aesthetic excellence.

The visual style is **Corporate / Modern** with a focus on high-clarity layouts and "appetizing" accents. It utilizes ample whitespace to allow high-resolution food photography to act as the primary visual driver, while UI elements remain crisp and functional to emphasize the "Easy Builder" value proposition.

## Colors

This design system uses a high-energy primary color, **Appetite Orange**, specifically chosen to stimulate appetite and drive conversions. The secondary and tertiary colors are reserved for specialized features like analytics or category tagging within the menu builder.

The background strategy relies on `surface-subtle` for section differentiation and pure `#ffffff` for content cards to maintain a clean, high-end feel. Text uses a deep navy-neutral rather than pure black to soften the contrast and improve readability for long-form menu editing.

## Typography

The system utilizes **Inter** exclusively to achieve a systematic, tech-forward appearance. 

- **Display levels** use heavy weights (ExtraBold) and tight letter-spacing to create impact in the hero section.
- **Body copy** maintains a generous line height for maximum legibility in professional environments.
- **Labels** are occasionally uppercase with slight tracking to differentiate metadata (like "QR Code Ready") from narrative text.

## Layout & Spacing

This design system follows a **Fixed Grid** model for desktop, centered within a 1280px container to ensure food imagery remains impactful without becoming overwhelming.

- **Desktop:** 12-column grid with 24px gutters. Section vertical padding is aggressive (120px) to provide the "luxury" of space.
- **Mobile:** Single column with 16px side margins. Content reflows vertically, with image-heavy cards stacking to prioritize visual menus.
- **Rhythm:** All spacing (padding, margins) is derived from an 8px base unit to maintain mathematical harmony.

## Elevation & Depth

Visual hierarchy is achieved through **Tonal Layers** and **Ambient Shadows**.

- **Surfaces:** Main content sits on white (#FFFFFF) cards. These cards are elevated from the `surface-subtle` background using a very soft, large-radius shadow (15% opacity of the neutral color) to imply a physical menu sitting on a table.
- **Depth:** Interactive elements like the "Menu Builder" preview use a subtle inner stroke (1px, 10% opacity) to provide a "glass" container look for mobile-first UI mocks.

## Shapes

The shape language is **Rounded**, reflecting the approachable and fluid nature of the hospitality industry. 

- **Buttons & Cards:** Use a 0.5rem (8px) radius as the standard.
- **Images:** High-quality food photography should utilize `rounded-xl` (1.5rem / 24px) to create a soft, framed window into the culinary world.
- **QR Codes:** Always framed within a container with `rounded-lg` to soften the technical nature of the code.

## Components

### Buttons
- **Primary:** Appetite Orange background, white text. Bold weight. Slight scale-up on hover.
- **Secondary:** Transparent background with an Appetite Orange border (2px). For "View Demo" actions.

### Features Grid
Cards should have a white background, soft ambient shadow, and a top-aligned icon in `hospitality-purple`. The title should be `headline-md`.

### Trust Bar (Social Proof)
Logos should be rendered in grayscale at 50% opacity, reverting to full color on hover. This ensures the "Trusted by 500+" section remains professional and doesn't compete with the primary CTA.

### Input Fields
Clean, 1px neutral borders that transition to Appetite Orange on focus. Labels sit outside the field in `label-bold` style.

### Menu Previewer
A specialized component that mimics a mobile device. It should use `rounded-xl` and feature a scrollable list of menu items with high-saturation imagery.