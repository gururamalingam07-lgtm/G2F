# G2F Fitness Studio: website

A static, responsive website for G2F Fitness Studio, Villivakkam, Chennai.
It has no build step, no framework, and no external requests.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | All page content, semantic sections, structured data (JSON-LD) |
| `styles.css` | Mobile-first layout, brand colours, focus states |
| `script.js` | `CONFIG` block (all editable client details) and small behaviour script |
| `assets/` | Put `hero.jpg` and other approved photos here |

## Run locally

Open `index.html` in a browser, or serve the folder:

```
python3 -m http.server 8080
```

Then visit http://localhost:8080.

## Edit client details

Almost everything that changes lives in the `CONFIG` object at the top of `script.js`:

- `phone`, `whatsapp`, `whatsappGreeting`, `directionsUrl`, `instagram`
- `address`, `hours`
- `offer`: shown only when `text` and `expires` (YYYY-MM-DD) are both set and not past
- `plans`: membership cards. Set `priceINR` to a number, or `null` to show "Ask for Pricing"
- `services`: facility cards

Rules built into the site:

- A blank `phone`, `whatsapp`, `directionsUrl` or `instagram` hides every button that depends on it.
- An empty `plans` list hides the Memberships section, its nav links, and the hero's "View Memberships" button.
- An empty `services` list hides the Services section and its nav links.
- No offer, or an expired offer, hides the banner.

## Also update in index.html

- The JSON-LD block in `<head>` (name, telephone, address, coordinates, hours, Instagram). Keep it in sync with `CONFIG`.
- The hero photo: add `assets/hero.jpg`. The CSS gradient shows until the file exists.
- Hero and About copy, if the client wants different wording.

## Sections not included yet

These were left out because the client has not supplied the content. Add them only when there is approved content:

- **Trainers** (name, photo, verified credentials)
- **Gallery** (client-owned or licensed photos, with alt text)
- **Member stories** (with the member's consent)
- **Gym tour booking** (only if the client offers tours and can take bookings)
- **FAQ answers** for trials, personal training, facilities and membership policies

## Not included on purpose

- Checkout, member login, and contact forms. These need a service and client approval.
- Map embeds and third-party scripts. Get Directions opens Google Maps in a new tab.

## Accessibility and performance

- Semantic landmarks, skip link, labelled site menu with `aria-expanded` and Escape to close.
- Visible focus outlines on every interactive element.
- Native `<details>` FAQ that works without JavaScript.
- Navigation links remain usable without JavaScript.
- Fonts are system fonts, so the page loads no external font files.

## Before publishing

See the checklist in the handover message. In short: confirm the contact details and Instagram handle, add the hero photo, a logo, the services and plans with prices, and add the live domain as a `<link rel="canonical">` and the JSON-LD `url` once it is known.
