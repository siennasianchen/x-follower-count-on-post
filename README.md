# Count for X

This Chrome extension displays a small follower icon and a compact count next to each author’s handle on X posts and replies. Hover over the count to see the full number.

![Four circled follower counts on X. Gold 6.5M, violet 67.4K, slate 49, and blue 5.2K.](follower-ranges.png)

The red circles mark the counts in this [example thread](https://x.com/scaling01/status/2133340218250211542). They appear only in the screenshot.

| Followers | Color |
| --- | --- |
| Under 1,000 | Slate |
| 1,000 to 9,999 | Sky blue |
| 10,000 to 999,999 | Violet |
| 1,000,000 or more | Gold |

## Install in Chrome

1. Select **Code → Download ZIP** on GitHub.
2. Extract the ZIP file. Keep the folder on your computer.
3. Open `chrome://extensions` and enable **Developer mode**.
4. Select **Load unpacked**. Select the folder that contains `manifest.json`.
5. Refresh your X tabs.

## How it works

The extension reads follower counts from the data that X loads in the current tab. It makes no additional network requests. The counts stay in memory until you reload or close the page.

If X does not supply a count, the extension leaves the space blank. Changes to the X page layout or data format can affect the display.
