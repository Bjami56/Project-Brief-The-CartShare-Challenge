# CartShare
A shared shopping cart for dorms, office teams and travel groups.

**Live site:** add your deployed URL here

## Features
- Create a room with a 6-character code, or join one
- Add and remove items, each tagged with who added it
- Progress bar toward the $75 free delivery threshold
- Per-person cost split
- Activity log (latest 50 actions)
- Printable receipt
- Responsive layout for phones and desktops

## Run locally
1. Clone the repository and open the folder.
2. Run `python -m http.server 8000` (or use VS Code Live Server).
3. Open http://localhost:8000. Internet is needed for Bootstrap and the font.

## Test with several users
1. Create a room in one tab.
2. Open the same URL in a NEW tab (not "Duplicate tab") and join with the code.
3. Add or remove items and watch both tabs update.

## Folder structure
    index.html
    css/      style.css, print.css
    js/       storage.js, app.js
    assets/   logo.svg
    README.md

## Built with
HTML forms, Bootstrap 5, Flexbox and Grid, localStorage, sessionStorage,
the `storage` event and CSS print rules.

## Limitation
Rooms are stored in the browser, so they sync between tabs of the same browser.
They do not sync across devices, different browsers or private windows.
