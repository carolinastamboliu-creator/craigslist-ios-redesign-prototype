# Coded prototype - Craigslist iOS redesign

A working web prototype of the redesign, built from the final screens on Figma page 06. It runs in Safari on iPhone and in any desktop browser, where it shows inside a phone frame with a short guide beside it. Plain HTML, CSS and JavaScript: no build step, no dependencies.

## Run it

From the project folder:

```
python3 -m http.server 8765 --directory prototype
```

Open http://localhost:8765. To try it on an iPhone on the same Wi-Fi, use the Mac's local address instead of localhost (System Settings > Wi-Fi > Details shows it), then Share > Add to Home Screen to run it full screen.

Live version: https://carolinastamboliu-creator.github.io/craigslist-ios-redesign-prototype/ (GitHub Pages, repo carolinastamboliu-creator/craigslist-ios-redesign-prototype). To update it, copy this folder into the repo and push.

## What works

| Brief item | What you can do |
|---|---|
| (a) Home | Search entry, 8 category tiles, Recently listed (newest listing from each category first, so the range of the marketplace shows), save buttons, floating tab bar |
| (b) Category, one level deep | For sale > subcategory tabs (Furniture, Bicycles...), full subcategory sheet with its own search, results |
| (c) Search | Recent searches, live suggestions with per-category counts, results with a short loading state |
| Refine | Filters sheet: category, price slider with histogram and min/max fields, distance stops, condition chips, seller type, Has image, Posted today; live "Show N results"; removable filter chips; Sort; grid and list layouts; Save search |
| (d) Listing details | Swipeable gallery with count and full-screen viewer, previous and next listing, share, save, More menu, details, description, approximate-area map, Open in Maps (Apple or Google, area only) |
| Contact | Reply > Contact seller sheet: Chat (sign-in sheet, then chat with prefilled message, send, quick replies, dictation mic; the listing card stays pinned under the header while typing), Email (compose sheet to the relay address; the button becomes "Emailed"), Contact info (copy to clipboard) |
| Return visits (Journey C) | The prototype starts as a first visit with no saved searches. Account > Simulate a return visit (or the URL ?demo=return) adds three saved searches as if saved last week. Home shows "New in your saved searches" with counts; opening one shows "N new, since your last visit, shown first" with New tags, then marks them seen. Saved opens on Searches (left segment, Listings on the right) and shows counts per search and the email alerts card (simulated). Saved listings and searches persist on the device; Account > Reset prototype data returns to a first visit and keeps the appearance setting. A new search starts without filters; refining from results keeps them. |

## Motion

Transitions explain where things come from and where they go. Every one animates only transform and opacity, and becomes an instant change or a crossfade under Reduce Motion.

| Moment | Motion | Why |
|---|---|---|
| Card to listing | The card photo grows into the listing gallery; the details rise in under it. Back returns the photo to its card when both are on screen, otherwise the standard slide. | Keeps the buyer's place: the photo they tapped is the one they see. |
| Push and pop | Standard iOS slide with parallax and dim. | Native navigation, no surprises. |
| Large sheets (Filters, Subcategory, Email) | Sheet slides up; the page behind recedes into a card, as with iOS page sheets. Drag down to dismiss. | Shows the sheet is a temporary layer over the same results. |
| Filters, chips, sort, subcategory, layout | A removed chip shrinks away; cards that stay glide to their new place; new cards rise in with a short stagger; the result count updates in place. | The eye can follow what changed instead of reading the grid again. |
| Search to results | The loading skeleton gives way to cards that rise in. | Perceived speed without a spinner. |
| Save | The bookmark bounces; the Saved tab icon answers. | Confirms the action and shows where the item went. |
| Chat send | The bubble rises from the composer; Delivered follows; quick replies arrive once. | The message feels sent, not just redrawn. |
| Tab bar | Icon bounces on tap; content switches instantly, as on iOS. | Feedback without slowing navigation. |
| Toast | Drops in with a gentle spring. | Brief status without blocking. |
| Press states | Card photos, buttons and the pinned listing give slightly under the finger. | Direct manipulation feel. |

Curves: navigation and sheets use the iOS default curve, cubic-bezier(.32, .72, 0, 1), 420 to 480 ms. Small objects use two springs sampled into CSS linear(): Bounce (damping .5) for things that answer a tap, Pop (damping .68) for things that arrive. Browsers without linear() get a cubic overshoot instead.

Native details carried over: Dark Mode (system or forced in Account), text sizes in rem that follow iOS Dynamic Type in Safari, Reduce Motion, 44 pt targets, VoiceOver labels, swipe-down to dismiss sheets, the browser back gesture follows the in-app stack, tapping the active tab returns to its root.

## What is simulated or illustrative

- Listings, prices and counts are illustrative (30 listings across furniture, bicycles, electronics, cars, antiques, appliances and sporting goods, so counts are smaller than in the Figma screens). All photos and the map are AI-generated (Figma AI); the Figma file holds the same images (page 04, Photography for the coded prototype).
- Nothing is sent or stored remotely. Chat, email, sign-in, voting, flagging and hiding only change local state; sign-in does not keep the address.
- The price histogram shape is illustrative, as in Figma.
- Location is fixed to Minneapolis. Categories other than For sale show a note.
- Icons are SVG stand-ins for SF Symbols (SF Symbols cannot be used on the web).
- Posting and Account are placeholders; they are outside the brief.

## Files

- `index.html` - shell, desktop guide and tab bar
- `styles.css` - tokens (Craigslist variable collection, light and dark) and components
- `app.js` - data, screens, navigation stack, sheets and actions
- `img/` - photos, map and app icon exported from the Figma file
