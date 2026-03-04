# Flowing Boards - Brand Color Extraction

**Site:** https://flowingboards.com/  
**Date:** March 4, 2026  
**Extraction Method:** Browser inspection + CSS stylesheet analysis

---

## Visual Branding Overview

The Flowing Boards website employs a **clean, minimalist aesthetic** with a primarily monochromatic base palette. The design features:

- High-contrast black text on white backgrounds
- Black and white product photography
- Natural wood tones from longboard products
- Strategic accent colors for calls-to-action and interactive elements
- Bold, athletic/action sports visual identity

---

## Primary Brand Colors

### 🔴 Red Accent - Primary
- **Hex:** `#F44336`
- **RGB:** `rgb(244, 67, 54)`
- **Usage:** Primary accent color, sale/discount badges, active states, hover effects, urgency indicators
- **Psychology:** Excitement, sales, action, urgency

### 🔵 Cyan Blue - Secondary
- **Hex:** `#00BCD4`
- **RGB:** `rgb(0, 188, 212)`
- **Usage:** Secondary accent, menu active states, product links, hover interactions
- **Psychology:** Trust, reliability, professionalism

### 🟡 Gold Yellow - Tertiary
- **Hex:** `#D6C031`
- **RGB:** `rgb(214, 192, 49)`
- **Usage:** Links, hover states, alternative sale badges, ratings/stars
- **Psychology:** Quality, value, premium

### 🟢 Lime Green - Mobile Accent
- **Hex:** `#C6D400`
- **RGB:** `rgb(198, 212, 0)`
- **Usage:** Mobile menu active states, tertiary accent
- **Psychology:** Energy, freshness, vitality

---

## Action Colors

### ✅ Success Green (Add to Cart)
- **Hex:** `#12AF04`
- **RGB:** `rgb(18, 175, 4)`
- **Usage:** Add to cart buttons, in-stock labels, positive actions
- **Psychology:** Success, go, availability

### 💬 WhatsApp Green
- **Hex:** `#25D366`
- **RGB:** `rgb(37, 211, 102)`
- **Usage:** WhatsApp chat button, contact CTAs
- **Psychology:** Communication, accessibility, instant help

---

## Neutral Palette

### Whites & Light Grays
| Color | Hex | RGB | Usage |
|-------|-----|-----|-------|
| **White** | `#FFFFFF` | `rgb(255, 255, 255)` | Main background, text on dark |
| **Light Gray** | `#F4F6F7` | `rgb(244, 246, 247)` | Section backgrounds, form fields |
| **Border Gray** | `#DFE5E8` | `rgb(223, 229, 232)` | Dividers, borders |

### Mid-Tone Grays
| Color | Hex | RGB | Usage |
|-------|-----|-----|-------|
| **Medium Gray** | `#99A9B5` | `rgb(153, 169, 181)` | Secondary text, metadata |
| **Slate Gray** | `#5F727F` | `rgb(95, 114, 127)` | Body text (primary) |
| **Dark Slate** | `#3C3950` | `rgb(60, 57, 80)` | Headings, menu items |

### Dark Grays & Blacks
| Color | Hex | RGB | Usage |
|-------|-----|-----|-------|
| **Charcoal** | `#212331` | `rgb(33, 35, 49)` | Menu overlays, dropdowns |
| **Near Black** | `#131314` | `rgb(19, 19, 20)` | Footer, very dark backgrounds |
| **Black** | `#000000` | `rgb(0, 0, 0)` | Text, icons, high contrast |

---

## Element-Specific Colors

### Header / Navigation
```css
background: #ffffff
text: #3c3950
active/hover: #00bcd4
dropdown-bg: #212331
mobile-menu-bg: #000000
mobile-menu-active: #c6d400
```

### Buttons

#### Primary CTA (Add to Cart)
```css
background: #12af04
color: #ffffff
```

#### WhatsApp Button
```css
background: #25d366
color: #ffffff
border: 3px solid #25d366
```

#### Dark Button (View All)
```css
background: #46485c
color: #ffffff
```

#### Basic Button
```css
background: #b6c6c9
color: #ffffff
```

### Product Badges

#### Discount Badge (Circular, e.g., "-23%")
```css
background: #F44336
color: #ffffff
shape: circular
```

#### Alternative Sale Badge
```css
background: #d6c031
color: #ffffff
border-color: #d6c031
```

### Typography
```css
h1-h3, h5-h6: #222222
h4: #3c3950
body: #5f727f
secondary-text: #99a9b5
links: #d6c031
link-hover: #00bcd4 or #d6c031
```

### Footer
```css
main-background: #ffffff
dark-section-bg: #000000
text: #5f727f (light section), #ffffff (dark section)
headings: #3c3950
links: #d6c031
social-icons: #000000
```

### Forms
```css
background: #f4f6f7
text: #3c3950
border: #dfe5e8
```

---

## CSS Custom Properties (Variables)

The site uses CSS variables extensively. Key variables include:

```css
/* Main backgrounds */
--thegem-to-main-bg-color: #ffffff
--styled-bg-color: #f4f6f7

/* Styled theme colors */
--thegem-to-styled-color1: #F44336FF  /* Red accent */
--thegem-to-styled-color2: #99a9b5    /* Medium gray */
--thegem-to-styled-color3: #f44336    /* Red accent alt */
--thegem-to-styled-color4: #131314    /* Near black */

/* Typography */
--thegem-to-body-color: #5f727f
--thegem-to-h1-color: #222
--thegem-to-h4-color: #3c3950

/* Interactive states */
--thegem-to-link-color: #d6c031
--thegem-to-hover-default-color: #d6c031
--thegem-to-menu-level1-active-color: #00bcd4

/* Products */
--thegem-to-product-title-color: #3c3950
--thegem-to-product-title-cart-color: #00bcd4
--thegem-to-product-grid-category-hover-color: #00BCD4FF
```

---

## Color Strategy Summary

### Primary Theme
**Minimalist monochrome with bold strategic accents**

### Color Scheme
- **Base:** White backgrounds with dark text
- **Contrast:** High contrast black/white with grayscale hierarchy
- **Accents:** Red for urgency/sales, Cyan for trust/interaction, Gold for value

### Call-to-Action Hierarchy
1. **Primary action:** Green (#12AF04) - Add to cart
2. **Communication:** WhatsApp green (#25D366) - Contact
3. **Urgency/Sales:** Red (#F44336) - Discount badges
4. **Navigation:** Cyan (#00BCD4) - Active/hover states

### Dark Mode Elements
- Footer sections: Black (#000000)
- Menu overlays: Charcoal (#212331)
- Product backgrounds: Near black (#131314)
- Mobile menu: Black (#000000)

### Accessibility
- High contrast ratios throughout
- Clear visual hierarchy using grayscale
- Distinct accent colors for interactive elements

---

## Brand Identity Notes

**Visual Style:** Clean, modern, athletic/action sports aesthetic  
**Photography:** Black and white with natural wood product tones  
**Typography:** Montserrat (headings, bold, uppercase), Source Sans Pro (body)  
**Color Psychology:**
- Red → Excitement, sales, urgency
- Blue → Trust, reliability, professionalism
- Green → Action, success, availability
- Gold → Quality, value, premium

**Consistency:** All accent colors are consistently applied across CTAs, interactive elements, and product displays.

---

## Complete Color Palette

All unique colors extracted from the site's CSS:

**Hex Colors (49 unique):**  
#000, #000000, #00BCD4, #00bcd4, #12af04, #131314, #171717, #212227, #212331, #222, #25d366, #333, #384554, #393d4f, #393d50, #394050, #3C3950, #3c3950, #444, #46485c, #494660, #494c64, #4c5867, #4e4e4e, #5F727F, #5f727f, #91a0ac, #99A9B5, #99a3b0, #99a9b5, #DFE5E8, #F44336, #FFFFFF, #b6c6c9, #b9b8be, #bbbbbb, #c6d400, #ccc, #d6c031, #dfe5e8, #f1f1f1, #f2f2f2, #f41, #f44336, #f4f6f7, #f7f7f7, #feffff, #fff, #ffffff

**RGBA Colors (18 unique):**  
rgba(0, 0, 0, 0), rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.8), rgba(0, 188, 212, 0.75), rgba(190, 190, 190, 0.1), rgba(214, 192, 49, 0.3), rgba(214, 192, 49, 0.8), rgba(255, 255, 255, 0), rgba(255, 255, 255, 0.8), rgba(255, 216, 0, 0.8), rgba(255, 43, 88, 0.8), rgba(45, 62, 79, 0.2), rgba(5, 5, 5, 0.1), rgba(53, 64, 147, 0.75), rgba(60, 57, 80, 0.6), rgba(70, 72, 92, 0.7), rgba(70, 72, 92, 0.8), rgba(95, 114, 127, 0.7)

---

## Files Generated

1. `flowingboards-brand-colors.json` - Complete JSON data export with all color information
2. `flowingboards-color-summary.md` - This human-readable summary document

---

*Generated by analyzing CSS stylesheets and visual inspection of the live site.*
