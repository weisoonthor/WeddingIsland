# Thor & Jia Chen – Wedding Island (storybook invitation)

Static site for GitHub Pages: upload everything in this folder to the repo `weisoonthor/WeddingIsland` (root), then Settings → Pages → Deploy from branch `main` / root.
Link: https://weisoonthor.github.io/WeddingIsland/

## Flow
Cover (arch, tree, balloon, couple poses) → envelope → letter → details (calendar, schedule, map, good to know) → photo album → wishes mailbox → RSVP → closing.
Tap the floating balloon for the hidden TV (plays `video/wedding.mp4`).

## Add your photos
Put files in `photos/` named `01.jpg`, `02.jpg` … (jpg/jpeg/png/webp). Up to the number of entries in the `PHOTOS` array in `index.html` (search "EDIT HERE"); edit captions there. Until a photo exists, a placeholder shows.
Note: new Chinese characters in captions may use a system font unless the font subset is regenerated.

## Add your video
Put `video/wedding.mp4` (under ~25 MB). Until then the TV shows "coming soon".

## Edit the letter
Search `id="letter"` in `index.html` and change the paragraphs (my wording is a draft).

## Guest links
Open `links.html` to make personal links like `.../WeddingIsland/?to=Aunty%20Lim`.

## Wishes mailbox (shared)
Deploy `wall-script.gs` as an Apps Script web app in a NEW Google Sheet (Execute as me, access Anyone), then paste the URL into `wallEndpoint` in `CFG`. Empty = device-only preview. Type x in the "Hidden" column to hide a note.

## RSVP
Posts name, attendance, guests, vegetarian, phone, message to the existing Apps Script (`rsvpEndpoint`). Set `whatsapp` in `CFG` for the fallback button.
