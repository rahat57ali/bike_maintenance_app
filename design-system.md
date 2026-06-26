# Farazio Moto — design-system.md
> Last updated: 2026-06-27
> Purpose: Design tokens for Antigravity UI work. Read this file for any UI/UX task. Do not deviate from any value here. Do not introduce new colors, fonts, or patterns.

---

## Colors

### Backgrounds
```
Main background       #0A0A0A    — all screens
Card surface          #181818    — standard cards, list rows, inputs
Elevated surface      #222222    — featured/active cards, selected states
Deep surface          #0F0F0F    — modal backgrounds, dev tools
Input background      #1A1A1A    — all text inputs
```

### Text
```
Primary               #FFFFFF
Secondary             rgba(255,255,255,0.5)
Disabled / hint       rgba(255,255,255,0.25)
Placeholder           rgba(255,255,255,0.25)
Muted label           rgba(255,255,255,0.4)
```

### Accent
```
Brass (primary)       #e8d5b0    — active states, labels, CTAs, progress fills
Brass tint bg         rgba(232,213,176,0.10)  — icon bg containers
Brass border          rgba(232,213,176,0.35)  — selected card border
Brass focus border    rgba(232,213,176,0.40)  — focused input border
```

### Status
```
Warning text          #D4923C    — alert chips, warning text
Warning bg            #3D2A10    — alert chip background
Warning border        rgba(196,136,42,0.25)
Warning bg tint       rgba(196,136,42,0.08)
Warning alt           #C4882A    — delete button, dev tools header label

Success               #2ECC71    — delete confirm tick, import success
Error                 #E74C3C    — delete cancel cross, import ignored
```

### Borders
```
Default card border   1px solid rgba(255,255,255,0.06)
Subtle border         1px solid rgba(255,255,255,0.08)
Input border          1px solid rgba(255,255,255,0.08)
Input focused         1px solid rgba(232,213,176,0.40)
Selected card         1px solid rgba(232,213,176,0.35)
Modal border-top      1px solid rgba(255,255,255,0.06)
Dashed empty state    1px dashed rgba(255,255,255,0.15)
```

---

## Typography

### Fonts
```
Display / Headings    Bebas Neue
Body / UI / Numbers   Inter
```
No other fonts. No system font fallback should be visible.

### Scale
```
Screen title          Bebas Neue  26px   — e.g. "Log entry", "Edit Entry"
Modal title           Bebas Neue  22px
Section display       Bebas Neue  18px   — e.g. save buttons
Health KPI number     Inter Bold  56–64px
Stats large number    Inter Bold  24px
Card value            Inter Bold  15–16px
Body / list item      Inter       15px   weight 500–600
Input text            Inter       15px   weight 400
Button label          Bebas Neue  17–18px
Section header label  Inter       10–11px  weight 700  all-caps  letter-spacing 0.08–0.12em
Card label / caption  Inter       10–11px  weight 400  rgba(255,255,255,0.5)
Input label           Inter       11px   weight 700  all-caps  letter-spacing 0.10em
Small caption         Inter       11–12px  rgba(255,255,255,0.4)
Tab bar label         Inter       12–13px  weight 500
Chip / badge text     Inter       12–13px  weight 500–600
Tiny / version        Inter       11px   rgba(255,255,255,0.2)
```

### Rules
- Section headers: all-caps, Inter 10–11px weight 700, brass `#e8d5b0`, letter-spacing 0.1em
- Input labels: all-caps, Inter 11px weight 700, `rgba(255,255,255,0.5)`, margin-bottom 4px
- Bebas Neue for all screen titles, modal titles, button labels, display numbers
- Inter for everything else

---

## Spacing

### Screen
```
Horizontal padding    16px       — all screens
Top padding           16px       — from safe area
Section gap           12–16px    — between major sections
```

### Cards
```
Card padding          16px
Card internal gap     12px
Card border-radius    16px
```

### Inputs
```
Input height          48px
Input padding         14px 16px
Input border-radius   12px
Gap between inputs    10px
Label margin-bottom   4px
```

### Buttons
```
Primary button height 50–52px
Button border-radius  12–14px
Button padding        (height-driven, full width)
```

### List items
```
List row padding      14px 16px
List row height       ~56px
Gap between rows      8px
```

---

## Border Radius

```
Screen cards          16px
List row cards        14px
Input fields          12px
Small chips / pills   12px
Full pill (search)    22px
Alert chip            20px
Active tab pill       22px
Drag handle           2px
Color swatches        50% (circle)
Icon containers       8px
Dev tools cards       14px
Stat mini cards       12px
```

---

## Elevation System

Three levels — no drop shadows used anywhere. Depth through background color only:
```
Level 0 — base        #0A0A0A    main background
Level 1 — surface     #181818    cards, rows, inputs
Level 2 — elevated    #222222    active/featured cards, selected states
```

---

## Component Tokens

### Primary CTA Button (Save, Confirm)
```
Background            #e8d5b0
Text color            #111111
Font                  Bebas Neue 17–18px
Height                50–52px
Border-radius         12–14px
Width                 full (flex: 1 or 100%)
```

### Destructive Button (Delete)
```
Background            rgba(196,136,42,0.12)
Border                1px solid rgba(196,136,42,0.25)
Text                  #C4882A  Bebas Neue 17px
Height                48px
Border-radius         12px
```

### Ghost Button
```
Background            rgba(255,255,255,0.06)
Border                1px solid rgba(255,255,255,0.10)
Text                  #FFFFFF  Bebas Neue 17px
Height                48px
Border-radius         12px
```

### Active Category / Filter Pill
```
Background            #e8d5b0
Text                  #111111  Inter 13px weight 600
Border-radius         12px
Height                32px
```

### Inactive Category / Filter Pill
```
Background            rgba(255,255,255,0.06)
Text                  rgba(255,255,255,0.5)  Inter 13px
Border-radius         12px
Height                32px
```

### Alert Chip (Oil change warning)
```
Background            #3D2A10
Text                  #D4923C  Inter 12–13px weight 500
Dot                   7px circle  #D4923C
Border-radius         20px
Padding               8px 18px
```

### Input Field
```
Background            #1A1A1A
Border default        1px solid rgba(255,255,255,0.08)
Border focused        1px solid rgba(232,213,176,0.40)
Text                  #FFFFFF  Inter 15px
Placeholder           rgba(255,255,255,0.25)
Border-radius         12px
Height                48px
Padding               14px 16px
```

### Read-only / Auto-calculated Input
```
Same as input field
Opacity               0.6
Not editable
```

### Stat Card (3-column row)
```
Background            #181818  (featured: #222222)
Border-radius         14–16px
Padding               12–14px
Label                 Inter 10–11px  rgba(255,255,255,0.5)  all-caps
Value                 Inter Bold  15–24px  white
```

### Quick Action Button (4-column row)
```
Background            rgba(255,255,255,0.05)
Border                1px solid rgba(255,255,255,0.08)
Border-radius         14px
Padding               14px 8px
Icon                  Lucide  20px  #e8d5b0
Label                 Inter 11px  rgba(255,255,255,0.65)
```

### List Entry Row (History / Recent Logs)
```
Icon container        32×32px  border-radius 8px  rgba(232,213,176,0.10)
Icon                  Lucide 16px  #e8d5b0
Title                 Inter 13px weight 500  white
Subtitle              Inter 11px  rgba(255,255,255,0.5)
Amount                Inter 13px weight 600  #e8d5b0
Separator             1px solid rgba(255,255,255,0.06)  — not after last item
```

### Modal / Bottom Sheet
```
Background            #111111
Top border-radius     20px
Drag handle           40×4px  rgba(255,255,255,0.15)  border-radius 2px  margin 12px auto
Header border-bottom  1px solid rgba(255,255,255,0.06)
Content padding       20px
Footer border-top     1px solid rgba(255,255,255,0.06)
Footer padding        16px 20px
Overlay               rgba(0,0,0,0.6)
```

### Bottom Navbar (floating)
```
Container background  #141414
Container border      1px solid rgba(255,255,255,0.10)
Container border-radius  28px
Container padding     5px
Container height      ~52px
Width                 ~260–280px  centered  not full width
Position              absolute  bottom 24px  alignSelf center

Active tab bg         linear-gradient(180deg, #D8D8D8 0%, #A8A8A8 50%, #C0C0C0 100%)
Active tab border-radius  22px
Active tab text       #111111  Inter 13px weight 600
Active tab icon       #1A1A1A  16px

Inactive tab text     rgba(255,255,255,0.75)  Inter 13px weight 500
```

### Brass Progress Bar (Health score)
```
Segment count         10
Filled color          #e8d5b0
Unfilled color        rgba(255,255,255,0.08)
Segment height        4px
Segment gap           3px
Border-radius         2px
```

### SVG Ring (Next Service)
```
Radius                ~24px
Stroke width          3px
Track color           rgba(255,255,255,0.08)
Progress color        #e8d5b0
Center label          Inter 11px  white
```

---

## Interactive States

```
Pressed / active      opacity: 0.7  OR  scale: 0.97
Disabled              opacity: 0.3
Loading               opacity: 0.5  + activity indicator
Focused input         border → rgba(232,213,176,0.40)
Selected card         border → rgba(232,213,176,0.35)  bg → #1E1E1E
```

---

## Rules — Never Violate

- No new colors outside this file
- No new fonts — Bebas Neue + Inter only
- No drop shadows, glows, blur, or gradients on UI surfaces (exception: navbar active tab silver gradient, bike hero radial glow)
- No full-width navbar — always floating pill
- Delete action only accessible inside edit modal — never swipe-to-delete on list rows
- Total Cost always `Math.round()` — never show decimals
- Minimum tap target: 44×44px on all interactive elements
- ScrollView bottom padding minimum 100px to clear floating navbar
- "NEW RECORD" label does not exist — do not add it back