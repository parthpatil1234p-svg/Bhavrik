# Design System: Bhavrik (भाव-rik)

## 1. Visual Theme & Atmosphere
A high-contrast, glare-resistant dark-mode market instrument built for buyers standing inside crowded, bright electronics hubs (Nehru Place, Lamington Road, SP Road). Density is **Daily App Balanced (5/10)** with **Cockpit Monospace Precision** for all currency rates, timestamps, and tax corridors.

## 2. Color Palette & Roles
- **Mandi Obsidian** (`#090d16`) — Primary viewport background surface (never pure `#000000`)
- **Elevated Slate** (`#111827`) — Card and modal container fill
- **Corridor Well** (`#0b0f19`) — Nested price band surface inside cards
- **Hairline Slate** (`#1f293d`) — 1px structural borders and dividers
- **Crisp Chalk** (`#f8fafc`) — Primary text and price readouts
- **Muted Steel** (`#94a3b8`) — Secondary labels, building locations, and timestamps
- **Bhav Emerald** (`#059669` / `#10b981`) — Single primary accent for verified GST rates, in-stock signals, CTAs, and focus rings
- **Trap Amber** (`#f59e0b`) — Semantic warning for pre-tax verbal quotes, low stock, and local billing traps
- **Outlier Crimson** (`#ef4444`) — Validation errors and rejected outlier alerts

## 3. Typography Rules
- **Display:** `Rubik` — Tight tracking, weight-driven section and card hierarchy
- **Body:** `Nunito Sans` — Clean legibility at 14px–16px, max 65ch line length
- **Mono:** `JetBrains Mono` — Mandatory for all `₹` amounts, GST breakdowns, report counts, and freshness percentages
- **Banned:** `Inter`, generic system serif fonts (`Times New Roman`, `Georgia`)

## 4. Component Stylings
- **Buttons:** Minimum 44px touch targets for one-hand thumb reach. Tactile `active:scale-[0.98]` feedback without neon outer glows.
- **Cards:** 16px border radius, 1px hairline border, clear first-read hierarchy: Category + Freshness -> Item Title -> Median `₹` Rate + GST vs. Cash -> Stock & Report Count -> Actions.
- **Inputs:** Explicit `<label>` above input, inline error banner above form, clear focus ring in `#10b981`.
- **Loaders:** Dimension-matched skeleton blocks (`animate-pulse`) on cards — no generic full-page circular spinners.
- **Empty States:** Direct guidance showing reference MSRP and one-tap `"Report Bhav"` prompt.

## 5. Layout Principles
- Responsive 2-column grid on desktop (`max-w-5xl`), collapsing cleanly to single-column stack below 768px.
- Zero horizontal overflow on narrow mobile viewports (`390px`).
- Mobile thumb-zone bottom navigation bar (`MobileNav`) with elevated primary field-report action.

## 6. Motion & Interaction
- Subtle radar pulse (`animate-ping`) reserved strictly for live `< 3h` freshness badges.
- Hardware-accelerated `transform` and `opacity` transitions only. Respect `prefers-reduced-motion`.

## 7. Anti-Patterns (Banned)
- No emojis anywhere in UI chrome or status badges (use Lucide SVG icons exclusively)
- No `Inter` font or generic serif fonts
- No pure black (`#000000`) or purple/blue AI neon button glows
- No AI copywriting clichés ("Elevate", "Seamless", "Unleash", "Next-Gen", "Game-changer")
- No generic placeholder names or fake round confidence numbers
