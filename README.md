# Coded prototype - Craigslist iOS redesign (concept)

A concept made for a Livefront design challenge. Not affiliated with craigslist.

A working web prototype of the redesign, built from the final screens on Figma page 06. It runs in Safari on iPhone and in any desktop browser, where it shows inside a phone frame with a short guide beside it. Plain HTML, CSS and JavaScript: no build step, no dependencies.

## Run it

From this folder:

```
python3 -m http.server 8765
```

Open http://localhost:8765. To try it on an iPhone on the same Wi-Fi, use the Mac's local address instead of localhost (System Settings > Wi-Fi > Details shows it), then Share > Add to Home Screen to run it full screen.

Live version: https://carolinastamboliu-creator.github.io/craigslist-ios-redesign-prototype/

## What works

| Brief item | What you can do |
|---|---|
| (a) Home | Search entry, 8 category tiles, Recently listed with save buttons, floating tab bar |
| (b) Category, one level deep | For sale > subcategory tabs (Furniture, Bicycles...), full subcategory sheet with its own search, results |
| (c) Search | Recent searches, live suggestions with per-category counts, results with a short loading state |
| Refine | Filters sheet: category, price slider with histogram and min/max fields, distance stops, condition chips, seller type, Has image, Posted today; live "Show N results"; removable filter chips; Sort; grid and list layouts; Save search |
| (d) Listing details | Swipeable gallery with count and full-screen viewer, previous and next listing, share, save, More menu, details, description, approximate-area map, Open in Maps (Apple or Google, area only) |
| Contact | Reply > Contact seller sheet: Chat (sign-in sheet, then chat with prefilled message, send, quick replies, dictation mic), Email (compose sheet to the relay address; the button becomes "Emailed"), Contact info (copy to clipboard) |
| Return visits | Saved listings and saved searches persist on the device; Messages lists conversations |

Native details carried over: Dark Mode (system or forced in Account), text sizes in rem that follow iOS Dynamic Type in Safari, Reduce Motion, 44 pt targets, VoiceOver labels, swipe-down to dismiss sheets, the browser back gesture follows the in-app stack, tapping the active tab returns to its root.

## What is simulated or illustrative

- Listings, prices and counts are illustrative (20 listings, so counts are smaller than in the Figma screens). Photos and the map are AI-generated (Figma AI), the same assets as the Figma file.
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
