# Troubleshooting

## A board won't load or loads slowly

First, check status.cloudcanvas.app for ongoing incidents. If the status page is green: hard-refresh the tab (Cmd/Ctrl+Shift+R), and make sure you're on a supported browser, the latest two versions of Chrome, Edge, Firefox, or Safari. Boards with thousands of objects load faster with **View → Performance mode** enabled, which simplifies rendering while you navigate.

## Changes aren't syncing between teammates

Real-time sync needs a WebSocket connection. Corporate firewalls and some VPNs block these, ask IT to allow wss://sync.cloudcanvas.app on port 443. A yellow "reconnecting" banner means your changes are saved locally and will sync automatically once the connection returns; nothing is lost.

## I can't find a board

Check **Recently deleted** in the workspace sidebar, deleted boards are recoverable for 30 days on all plans. If a teammate moved the board to a private folder you're not in, ask them to re-share it; board owners can always see their boards under **Created by me**.

## Export fails or produces a blank file

Exports of very large boards can time out on slow connections. Try exporting a selection instead: select the frames you need, right-click, and choose **Export selection**. If PDFs come out blank, disable browser extensions that block canvas rendering (some privacy extensions do) and retry.

## Recovering earlier versions of a board

Pro and Business plans have version history: open the board menu → **Version history**, hover a snapshot to preview, and click **Restore**. Restoring creates a copy first, so nothing is overwritten. Free plans don't include version history.
