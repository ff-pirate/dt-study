# Test checklist: Mini App spike S1 (v0.10.3)

Goal: decide whether a full screen study mode in Telegram is worth building. Do this on your **Android phone** with a current Telegram.
Setup: `miniapp/README.md` (GitHub Pages), `MINIAPP_URL` in `.env`, release, then `/study` in the bot (owners only).
Open the gear in the page: the **Test report** lists most of the answers below. Press **Copy report**, paste it into the chat with me.

| # | Check | How | Pass if |
|---|---|---|---|
| 1 | Card fits full screen | Open study mode; look at 12 cards in Focus; then More | Focus needs no scrolling on all 12; More scrolls inside the card, not the chat |
| 2 | Native buttons | Press Next and Back at the bottom; the arrow at the top left | Cards change instantly; the top left arrow closes study mode |
| 3 | Keep screen on | Gear, switch on "Keep screen on", put the phone down for 5 minutes (screen timeout shorter than that) | The screen stays lit; the report line "keep screen on" says what was used |
| 4 | Offline | Open once online, close it, switch on airplane mode, open `/study` again | The cards load and work |
| 5 | Looks right | Try light and dark theme, rotate the phone, look at the camera cutout and the system bars | Nothing hides behind the cutout or bars; text readable |
| 6 | Fast | Swipe through 12 cards | A change feels instant |
| 7 | Full screen switch | Gear, "Full screen" off and on | Both work, layout stays correct |
| 8 | Language | Gear, RU+EN / RU / EN | Texts change as in the bot |

Also tell me: which of the 12 cards you would still prefer to scroll in Focus, and what you miss at the bottom (more buttons? less?).

If a step fails, send the report and one sentence about what you saw. Known unknowns (why this is a spike): whether keep-awake and the offline cache work inside Telegram's Android web view.


## Page S1.1 (2026-12-23): what to check after uploading the new files
1. Upload `index.html`, `style.css`, `app.js`, `sw.js` to `dt-study` (replace), commit. Wait 1 to 2 minutes.
2. Open `/study` twice (the first load may show the old page from the cache; the second shows the new one). The report must start with "page S1.1".
3. Swipe: the card follows your finger, slides out, the next one slides in. A short drag springs back. The buttons slide the same way.
4. (S1.2) Top: the card starts below the Telegram Back pill and menu capsule; position, Focus/More and the gear sit in the middle of that row. Adjust with Top space in the gear sheet if it is too tight or too loose, and tell me the final value.
4b. Bars: top and bottom are thinner. If you use the native Telegram buttons, switch "Native bottom buttons" off in the gear sheet to see the compact page buttons.
5. Screen: on without touching the switch. Leave the phone for 10 minutes: a note says the screen may sleep; a touch turns it on again.
6. Paste the report again.
