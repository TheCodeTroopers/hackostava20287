# Hackothsava 2027 — Interactive Scroll Invitation & Landing Site

Modern **Next.js 15 (App Router, TypeScript, Tailwind CSS, GSAP)** build matching the Hackothsava 2027 mockup across all four states:

1. **Sealed Scroll** — Deep `#3B1010` maroon backdrop, engraved rolled parchment scroll with braided golden cord and tassels, sculpted glossy maroon wax seal (`<button>`, keyboard accessible), preloader halo, `"Skip"`, and optional synthesized temple bell + paper rustle chime (off by default).
2. **Unrolling Animation (~2.5s GPU-composited GSAP timeline)** — Wax seal presses, cracks into jagged halves, and drops away with gold dust & marigold petals; wooden scroll rollers slide apart while the aged parchment invitation sheet reveals symmetrically via `clip-path`; crest logo, personalized greeting (`?team=Name`), display title, live countdown, date/venue, and CTAs stagger in.
3. **Invitation Reveal** — Crisp real HTML over the illustrated parchment canvas, live countdown to `2027-01-22T09:00:00+05:30` (switches to `"Hackothsava is live"` at zero), `Notify me`, WhatsApp `Share`, `Reseal`, and scroll-wheel / `"Enter Hackothsava →"` trigger.
4. **Seamless Curl Transition → Full Homepage** — Vertical parchment cylinder curls the overlay sideways off-screen to reveal the Coastal Karnataka Hero (temple, palms, lighthouse, sunset, ocean waves, fishing boats, drifting birds, golden sun halo), Navbar, monumental title lockup with gold flourishes, 3 illustrated track cards (`WeatherGPT`, `Rural Market Intelligence`, `Internship & Opportunity Aggregator`), curling teal wave border, About, Challenges, Timeline, Sponsors, FAQ, and Footer.

## Quick Setup (3 commands)

Run inside `d:\Hackothsava` in PowerShell:

```powershell
# 1. Copy the 11 generated watercolor-gouache artworks into public/assets/
powershell -ExecutionPolicy Bypass -File .\scripts\setup-assets.ps1

# 2. Install packages
npm install

# 3. Run locally
npm run dev
```

Open `http://localhost:3000`.

### Handy Query Parameters
- `?team=TeamNova` — Displays `"Dear TeamNova,"` on the invitation and modal (inserted safely as plain text).
- `?replay=1` — Forces the sealed scroll intro even for returning visitors (`localStorage` remembers visitors so they jump straight to the opened invitation by default).

## Customize Before Launch
Edit [`src/lib/eventConfig.ts`](./src/lib/eventConfig.ts):
- Replace `notifyFormUrl` with your live Google Form / Tally / Devfolio URL.
- Confirm `targetIso` (`2027-01-22T09:00:00+05:30`), `registrationOpenLabel`, `contactEmail`, and `contactPhone`.
- To swap in an official college/event logo file, overwrite `public/assets/logo.jpg` (or update the filename in `HeroSection.tsx`, `ScrollExperience.tsx`, and `layout.tsx`).
- Optional production optimization: convert `public/assets/*.jpg` to WebP (quality ~82) using `sharp` / `squoosh` to keep initial download well under 2 MB.

## Pre-Launch Checklist
- [ ] Run `scripts\setup-assets.ps1` and verify all 11 files exist in `public\assets\`
- [ ] Run `npm run build` and check Lighthouse (Performance & Accessibility)
- [ ] Test scroll unroll on Android Chrome and iPhone Safari (`360px`, `390px`, `768px`, `1440px`)
- [ ] Confirm spelling of `"Hackothsava 2027"`, dates, venue, and official logo permissions
- [ ] Verify the Notify Me Google Form link from a phone
