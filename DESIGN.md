---
name: Spectrum Web
description: Acoustic engineering with real industrial photography and restrained liquid glass.
colors:
  home-ink: "#202a30"
  home-paper: "#f2f4f5"
  home-line: "#cad1d5"
  home-accent: "#8d2335"
  home-accent-hover: "#701c2a"
  home-teal: "#304e5c"
  home-dark: "#172831"
  home-copy: "#46545d"
  white: "#fff"
  shared-ink: "#252727"
  shared-accent: "#bc2937"
  shared-teal: "#246760"
  service-paper: "#f5f7f5"
  service-green: "#244e43"
typography:
  display:
    fontFamily: "Editorial, Georgia, serif"
    fontSize: "88px"
    fontWeight: 600
    lineHeight: 0.99
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Editorial, Georgia, serif"
    fontSize: "60px"
    fontWeight: 600
    lineHeight: 1.03
    letterSpacing: "-0.025em"
  body:
    fontFamily: "Segoe UI, Arial, sans-serif"
    fontSize: "17px"
    lineHeight: 1.7
  label:
    fontFamily: "Segoe UI, Arial, sans-serif"
    fontSize: "15px"
    fontWeight: 500
rounded:
  shared: "3px"
  compact: "8px"
  catalog-image: "10px"
  glass-button: "12px"
  glass-surface: "16px"
spacing:
  mobile-gutter: "22px"
  desktop-gutter: "32px"
  product-gap: "32px"
components:
  button-primary:
    backgroundColor: "{colors.home-accent}"
    textColor: "{colors.white}"
    rounded: "{rounded.shared}"
    padding: "14px 22px"
  button-primary-hover:
    backgroundColor: "{colors.home-accent-hover}"
  button-navigation:
    backgroundColor: "{colors.home-accent}"
    textColor: "{colors.white}"
    rounded: "{rounded.compact}"
    padding: "14px 22px"
  button-glass:
    backgroundColor: "linear-gradient(125deg,#ffffff30,#ffffff12)"
    textColor: "{colors.white}"
    rounded: "{rounded.glass-button}"
    padding: "16px 24px"
---

# Design System: Spectrum Web

## Overview

**Creative North Star: "Acoustic engineering in polished glass"**

The homepage pairs Spectrum's real industrial photographs with generous editorial typography, cool reading surfaces and translucent navigation. Burgundy actions and blue graphite backgrounds give the liquid-glass treatment a restrained, technical character. The original IAS identity and local project/product imagery remain binding brand assets.

This is a merged record of the implemented homepage and the retained inner-page system. The home is industrial-first while retaining architectural acoustics, training, the full catalog, history and values. Its experience statement is “Más de 36 años.” These are current home content decisions, not a requirement to repeat its composition on every page.

**Key Characteristics:**

- Real instrumentation, fieldwork and acoustic-treatment photography.
- Serif editorial headings with practical sans-serif body copy.
- Glass concentrated on navigation and actions above photographs.
- Clear reading surfaces, generous spacing and direct paths to technical information.

## Colors

The homepage uses burgundy, cool paper and blue graphite. Primary home accent and hover tokens identify actions, editorial links and catalog labels. Home teal supports the neutral industrial palette; dark product and story bands frame photographs and white type. Muted home copy supports long descriptions without competing with headings.

Retained inner pages use the shared white, graphite, red and teal system from `css/spectrum.css`. Existing premium service surfaces keep the greener paper and green accent from `css/premium.css`. Do not globally replace these with home colors as part of a homepage edit.

**The Scoped Palette Rule.** The home palette is applied through its industrial body scope and its home-only stylesheet; shared tokens continue to serve unchanged routes.

## Typography

The local Cormorant Garamond semibold file (`fonts/cormorant-garamond-600.ttf`) is registered as Editorial, with Georgia and serif fallbacks. It gives homepage display, section, service and product headings their editorial character. Segoe UI, Arial and sans-serif remain the reading and navigation stack.

The frontmatter display and headline roles describe the desktop home, not global element defaults. The hero steps to 76px below 1000px, 58px below 700px and 50px below 370px; it reaches 96px above 1600px. Home section headlines use 60px, 50px and 44px across desktop/tablet/mobile. Story headings and other sections have their own observed sizes. Introductory copy is 18px with comfortable leading; longer story copy is capped at 60ch. Typography uses explicit responsive steps rather than viewport-scaled sizes.

Unchanged technical pages retain Segoe UI headings unless they already use the premium service treatment, which uses Editorial for its large headings.

## Layout

The shared container is capped at 1240px with desktop gutters of 32px, reduced to 22px below 900px. The home opens with an 850px photographic hero, a floating sticky header and a three-part glass specialty navigation. Below it are the experience statement, service accordion with a real project photograph, five featured products, values, a fieldwork story, expandable full catalog, program information, client logos and contact invitation.

The first three products are equal-width cards; curtains and doors are smaller linked rows underneath. The service and experience layouts use two columns. Below 700px these sections and the products stack; the photographic story also becomes one column. Mobile hero height is content-driven with a 760px minimum. The three specialty links remain in a compact horizontal group, hiding secondary labels and arrows.

Navigation folds at 900px. The complete catalog retains three columns on desktop and two below 900px, including phones. Search controls and shared content/contact bands stack below 600px. Existing technical galleries keep their established layout and dependencies.

## Elevation & Depth

Liquid glass combines translucent gradients, inset highlights, soft exterior shadows and backdrop blur. The header uses a 28px blur with 145% saturation; the specialty navigation uses 26px/150%, and glass actions use 18px/150%. Reading areas and product presentations rely on color contrast and spacing rather than raised cards. Exact shadow and motion values are recorded in `.impeccable/design.json`.

Opaque fallbacks are provided when backdrop filtering is unsupported. The glass action's light sweep is a hover treatment, and reduced-motion mode disables this sweep, transitions and smooth scrolling.

**The Readable Glass Rule.** Keep glass over a photograph with a deliberate dark scrim, or use the established opaque fallback. Keep long copy on stable reading surfaces.

## Shapes

The home header and specialty navigation share softly rounded glass surfaces. Glass actions and product images use the smaller glass-button radius; photographic service panels use the glass-surface radius. Small product rows and the header action use compact corners. Catalog photographs have their own intermediate radius. The full-width industrial story and background bands remain rectangular. Retained shared controls and inner-page components keep their existing modest corners.

## Components

### Navigation and actions

The floating header retains the IAS logo, ordinary text links and a burgundy contact action. Mobile uses the existing accessible menu toggle and Escape handling. The glass action has a soft white highlight and a moving hover sheen. Burgundy actions darken on hover; keyboard focus receives a visible 3px outline with a 4px offset, using the home's rose focus color. Editorial links use burgundy text and a fine underline.

### Service accordion

Native `details` and `summary` present measurement first, then noise control, modeling, architectural acoustics, and specialist tests/training. The measurement item is initially open. Thin dividers separate large serif summaries, and the plus icon rotates for expanded state. Each service has explanatory copy and a direct route; the accompanying real project photo is sticky on wide screens and returns to normal flow on phones.

### Product presentations

Cirrus Research, SoundPLAN and acoustic cabins have large contained images on pale backgrounds, serif titles and short descriptions. Acoustic curtains and doors use compact image links underneath. These five features link to their retained technical pages. Hover underlines the main product title without introducing an elevated card shell.

### Catalog and fields

The full catalog is a native expandable disclosure, initially closed. Its search and category controls become available through progressive enhancement. Filtering remains accent-insensitive, with a live result count, empty state and reset action. White fields have thin borders, modest corners and a 50px height. The catalog remains present as ordinary links without JavaScript.

### Shared content and ownership

Edit `site-src/pages/index.html` for the home. Shared head, header, footer, catalog and clients remain in `site-src/partials/`; `js/spectrum.js` owns menu and filtering behavior. CSS is layered as legacy base/responsive styles, `css/spectrum.css`, `css/premium.css`, then **home-only `css/liquid.css`**, which overrides the premium presentation. Preserve existing technical gallery dependencies until separately migrated. Public routes, original documents, PHP forms, contact details and legal footer are retained.

## Do's and Don'ts

- **Do** preserve real local photographs, recognizable product imagery and the original IAS identity.
- **Do** retain meaningful service/product descriptions and direct links to the technical content.
- **Do** keep industrial needs first on the homepage while preserving the wider offer, experience, values and history.
- **Do** keep focus, native disclosures, menu keyboard behavior, reduced-motion support and opaque glass fallbacks.
- **Do** scope home changes to the home stylesheet and verify shared routes when changing shared partials.
- **Don't** apply the home palette or composition to unchanged inner pages without a separate design decision.
- **Don't** replace product/field photographs with decorative stock imagery or invented technical claims.
- **Don't** hide the complete catalog behind a JavaScript-only interaction.

Current implementation verification: homepage checks at 1440px, 768px and 390px pass, including accordion, catalog and responsive menu behavior. The generated 18-page asset/link audit reports zero defects. These are the reviewed baseline, not a substitute for checking subsequent changes.
