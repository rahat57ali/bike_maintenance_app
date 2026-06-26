# Farazio Moto — brain.md
> Last updated: 2026-06-27
> Purpose: Single source of truth for AI assistants (Codex, Antigravity). Read this file before touching any part of the project. After completing any task, update the relevant sections only — do not rewrite the entire file.

---

## 1. Project Overview

Farazio Moto is a personal motorcycle maintenance tracker app built for the Pakistani market. It is a dark-themed React Native (Expo) app for a single user (Rahat) who rides a Honda CD70 Pridor. The app tracks fuel fills, oil changes, expenses, and notes — with statistics, history, and a profile screen.

**Target platform:** Android (primary), iOS (secondary)
**Currency:** PKR (Pakistani Rupees) — always display as `Rs.`
**Distance unit:** km
**Fuel efficiency unit:** km/L

---

## 2. Tech Stack

| Layer | Choice |
|-------|--------|
| Framework | React Native (Expo SDK 53) |
| Language | TypeScript |
| Navigation | Expo Router or React Navigation (confirm in project) |
| Storage | AsyncStorage |
| Fonts | Bebas Neue (display), Inter (body) |
| Icons | Lucide React Native |
| Charts | Confirm installed library in project |
| Excel I/O | SheetJS (`xlsx`) |
| File picker | `expo-document-picker` |
| File sharing | `expo-sharing` |
| File system | `expo-file-system` |
| Haptics | `expo-haptics` |
| Date picker | `@react-native-community/datetimepicker` |
| Gradients | `expo-linear-gradient` |

**React version:** 18.3.1 (downgraded from 19 — do not upgrade)
**Always use `--legacy-peer-deps`** when installing packages

**Known resolved conflicts:**
- React 19 incompatible with `lucide-react-native` — stay on 18.3.1
- `react-native-reanimated` 4.x does not work in Expo Go — use 3.x
- `expo-notifications` push removed from Expo Go since SDK 53

---

## 3. Folder Structure

```
/app                    — screens (Expo Router)
/components             — reusable components
/constants
  bikeData.ts           — all bike models, tank capacities, colors
  bikeImageMap.ts       — static map of company/model/color → image path
/assets
  /bikes
    /honda              — bike images, named {model}-{color}.png
    /suzuki
    /yamaha
    placeholder.png     — fallback if image not found
/hooks                  — custom hooks (storage, calculations)
/utils                  — calculation logic, validation, formatting
brain.md                — this file
design-system.md        — design tokens only
```

---

## 4. Screen Inventory

### Garage (Home) Screen
- Vehicle header: bike image thumbnail, name, cc, "Edit" button
- Hero area: full-bleed bike image, large watermark text behind bike (`rgba(255,255,255,0.04)`, Bebas Neue ~85px), radial brass glow beneath bike
- Health status card: "YOU'RE GOOD" headline, subtitle, 10-segment brass progress bar, "8/10" label
- Stats row (3 cards): Odometer | AVG EFFICIENCY | Spent this month
  - AVG EFFICIENCY shows: avg km/L as primary, avg Rs./L as secondary, mini brass bar (fill = avg km/L / 60)
  - If fewer than 2 fuel entries: show `-- km/L`
- Quick Actions row (4 buttons): Log Fuel, Log Service, Log Expense, Add Note
  - Each deep-links to Add screen with pre-selection param
- Next Service Countdown card: "18 days" large, service type + km label, SVG ring (progress = used_km / service_interval)
- Recent Logs list: last 3 entries, empty state if none
- Floating navbar at bottom

### History Screen
- Tab bar with 3 tabs: [Fuel/existing] | [existing] | Average
- Each entry row is tappable → opens Edit modal
- **Average tab:** line chart of km/L per fuel segment, brass line, labeled data points, date on X axis
- **Price trend chart:** proper line chart with `Rs. [price]` label above each point, date below X axis, brass line, Y axis shows min/max only

### Add Screen
- Header: "FARAZIO MOTO" label (small), "Log entry" title (Bebas Neue)
- 2-tab toggle: "Log Entry" | "Add Note"
- **Log Entry tab:**
  - Category selector: 3 pills — Fuel Fill | Oil Change | Expense
  - Date picker (always shown, topmost field)
  - Fields swap per category (see field sets below)
  - "SCAN WITH CAMERA" link (Log Entry only)
- **Add Note tab:** Date picker, large textarea, optional odometer
- SAVE ENTRY button: full width, brass bg, dark text, always visible without scrolling
- No "NEW RECORD" label — removed
- Layout is spacing-optimized to fit 390×844px without scrolling

**Field sets:**
- Fuel Fill: Odometer, Price per Litre, Litres Filled, Total Cost (auto-calc, read-only, `Math.round()`)
- Oil Change: Odometer, Oil Brand / Type, Notes (optional)
- Expense: Odometer, Category picker (Parts/Repair/Wash/Tyres/Other), Amount (Rs.), Notes (optional)

**Deep-link params from dashboard:**
```typescript
{ tab: 'log' | 'note', category: 'fuel' | 'oil' | 'expense' }
```

### Profile Screen
- Bike selection card (tappable) → opens fullscreen bike selection modal
- Modal is two-step: Company → Model + Color
- On confirm: saves company, model, color, tankCapacity, tankReserve to AsyncStorage
- Updates bike hero image on Garage screen

### Dev Tools (Easter Egg)
- Trigger: 5 consecutive taps on Profile tab within 2-second window between taps
- Haptic on 5th tap: `Haptics.ImpactFeedbackStyle.Heavy`
- Bottom sheet, not fullscreen
- Two options: Import Data, Export Data
- Import has 3 UI states: `idle` | `processing` | `result`
- See Import/Export section below for full details

---

## 5. Data Model

### Entry object (all log entries share this shape):
```typescript
interface Entry {
  id: string;                  // uuid or timestamp string
  date: string;                // ISO format YYYY-MM-DD — user selected, allows past dates
  type: 'fuel' | 'oil_change' | 'expense' | 'note';
  odometer?: number;           // integer, km — required on all except note
  pricePerLitre?: number;      // fuel only
  litresFilled?: number;       // fuel only
  totalCost?: number;          // fuel and expense — always integer (Math.round)
  oilBrand?: string;           // oil_change only
  expenseCategory?: 'Parts' | 'Repair' | 'Wash' | 'Tyres' | 'Other'; // expense only
  notes?: string;              // optional on all types
}
```

### Storage:
- All entries in AsyncStorage
- Retrieved sorted by date descending
- On save: insert into correct chronological position, do not just append
- Deduplication key: `date + type + odometer`

### Profile object:
```typescript
interface BikeProfile {
  company: string;
  model: string;
  color: string;
  tankCapacity: number;        // total litres
  tankReserve: number;         // reserve litres
}
```

---

## 6. Calculation Logic

**Average km/L (per segment):**
- Sort fuel entries by date ascending
- Segment = (odometer at fill B − odometer at fill A) ÷ litres filled at fill B
- Overall average = mean of all valid segments
- Skip first fuel entry (no previous odometer to diff against)
- Minimum 2 fuel entries required — show `-- km/L` otherwise

**Spent this month:**
- Sum of `totalCost` for all entries where `date` falls in current calendar month

**Next service countdown:**
- Based on most recent oil_change entry by date (not insertion order)
- Days remaining = target date − today
- km remaining = service_interval_km − (current odometer − odometer at last oil change)

**Health score:**
- Drives the 10-segment bar on Garage screen
- Filled segments = Math.round(healthScore / 10)
- Define health score calculation in utils — currently shown as 8/10

**Total Cost auto-calculation (Fuel Fill):**
- `Math.round(pricePerLitre * litresFilled)`

---

## 7. Bike Data

### Atlas Honda
| Model | Tank | Reserve | Colors |
|-------|------|---------|--------|
| CD 70 | 8.5L | 1.0L | Red, Black, Blue |
| CD 70 Dream | 8.6L | 1.0L | Red, Black, Silver |
| Pridor | 9.7L | 1.5L | Red, Black, Blue |
| CG 125 | 9.2L | 2.0L | Red, Black, Blue |
| CG 125S | 9.2L | 2.0L | Red, Black |
| CG 125S Gold | 9.2L | 2.0L | Red, Black |
| CB 125F | 12.2L | 2.1L | Red, Blue |
| CB 150F | 13.0L | 1.4L | Red, Black, Silver |

### Suzuki Pakistan
| Model | Tank | Reserve | Colors |
|-------|------|---------|--------|
| GD 110S | 9.0L | 1.5L | Red, Black, Grey, Blue |
| GS 150 | 12.0L | 2.0L | Red, Black |
| GR 150 | 12.5L | 2.1L | Red, Black |
| GSX 125 | 14.2L | 2.0L | Red, Black, Blue |

### Yamaha Pakistan
| Model | Tank | Reserve | Colors |
|-------|------|---------|--------|
| YB 125Z | 13.0L | 1.5L | Red, Black |
| YB 125Z-DX | 13.0L | 1.5L | Red, Black, Metallic Blue |
| YBR 125 | 13.0L | 1.5L | Red, Black, Blue |
| YBR 125G | 13.0L | 1.5L | Metallic Black, Matt Dark Gray, Matt Orange |

### Color hex map:
```
Red           → #C0392B
Black         → #111111 (with rgba(255,255,255,0.3) border in UI)
Blue          → #1A5276
Silver        → #A8A9AD
Grey          → #717D7E
Gold          → #D4AC0D
Metallic Blue → #2E4A7A
Metallic Black→ #1C1C1C (with border)
Matt Dark Gray→ #4A4A4A
Matt Orange   → #CA6F1E
```

---

## 8. Image Naming Convention

**Path:** `/assets/bikes/{company}/{model}-{color}.png`
**Rules:** lowercase, hyphens only, no spaces
**Company folders:** `honda`, `suzuki`, `yamaha`

**Model slugs:**
```
cd70, cd70-dream, pridor, cg125, cg125s, cg125s-gold, cb125f, cb150f
gd110s, gs150, gr150, gsx125
yb125z, yb125z-dx, ybr125, ybr125g
```

**Color slugs:**
```
red, black, blue, silver, grey, gold,
metallic-blue, metallic-black, matt-dark-gray, matt-orange
```

**Example paths:**
```
/assets/bikes/honda/pridor-red.png
/assets/bikes/suzuki/gd110s-grey.png
/assets/bikes/yamaha/ybr125g-matt-orange.png
```

**Fallback:** `/assets/bikes/placeholder.png`
**Config file:** `/constants/bikeImageMap.ts`

---

## 9. Excel Import / Export Format

**Sheet name:** `farazio_moto_data`
**Filename on export:** `farazio_moto_[YYYY-MM-DD].xlsx`

**Column schema (fixed order, parsed by index):**
| Col | Header | Format | Used by |
|-----|--------|--------|---------|
| A | `date` | YYYY-MM-DD | all |
| B | `type` | fuel/oil_change/expense/note | all |
| C | `odometer` | integer | all except note |
| D | `price_per_litre` | decimal | fuel |
| E | `litres_filled` | decimal | fuel |
| F | `total_cost` | integer | fuel, expense |
| G | `oil_brand` | string | oil_change |
| H | `expense_category` | Parts/Repair/Wash/Tyres/Other | expense |
| I | `notes` | string | optional all |

**Import validation error strings (exact):**
- `"Invalid or missing date (expected YYYY-MM-DD)"`
- `"Missing or invalid type (expected fuel / oil_change / expense / note)"`
- `"Missing odometer value"`
- `"Duplicate entry (date + type + odometer already exists)"`
- `"Price per litre missing or non-numeric"`
- `"Litres filled missing or non-numeric"`

**Import UI states:** `idle` → `processing` → `result`
**Processing:** row by row with `await new Promise(r => setTimeout(r, 8))` between rows
**Result buckets:** Detected, Imported, Duplicates, Ignored
**Ignored rows export:** `farazio_moto_ignored_[YYYY-MM-DD].xlsx`, sheet `ignored_rows`
Columns: `row_number`, `date`, `type`, `odometer`, `reason`

---

## 10. Navbar — Easter Egg

- 5 consecutive taps on Profile tab
- Max 2 seconds between each tap
- Counter resets on: tab switch, sheet dismiss, timeout
- Haptic on trigger: `Haptics.ImpactFeedbackStyle.Heavy`
- Normal Profile navigation continues working on every tap

---

## 11. Edit Entry Modal

- Triggered by tapping any History list row
- Bottom sheet modal, `animationType: "slide"`, height 85% of screen
- Overlay: `rgba(0,0,0,0.6)` — tapping overlay does nothing
- Close button (×) in header
- Pre-populates all fields from tapped entry
- Footer: Save + Delete on same row (`flexDirection: row`)
- Delete button has 3 states: Default → Confirmation (tick/cross) → reverts on cross
- Tick (✓): `#2ECC71`, confirms delete
- Cross (✗): `#E74C3C`, reverts to default state
- Revert to default automatically if user interacts with any field while in confirmation state

---

## 12. Decisions Already Made (do not re-suggest)

- Theme: dark luxury minimal — `#0A0A0A` base, brass `#e8d5b0` accent. Theme change deferred.
- No new colors outside the design system
- No new fonts — Bebas Neue + Inter only
- React 18.3.1 — do not upgrade
- AsyncStorage only — no SQLite, no Firebase
- PKR currency, km distance — no unit switching
- Delete is only accessible inside the edit modal — not via swipe on list rows
- "NEW RECORD" label removed from Add screen
- Total Cost always rounded to integer (`Math.round`)
- Unused Excel columns left blank on export — not zero, not "N/A"
- Import merges with existing data — never wipes
- brain.md + design-system.md are the two AI context files

---

## 13. Update Instructions for AI

After completing any task, update only the sections of this file that changed:
- New screen or component → update Screen Inventory
- Data model change → update Data Model
- New calculation → update Calculation Logic
- New decision → update Decisions Already Made
- New dependency → update Tech Stack

Do not rewrite sections that did not change.
Add `Last updated: [date] by [Codex/Antigravity]` at the top.