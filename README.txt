Therese Clementine A. Gonzales — 1st Birthday Attendance Website
===============================================================

What this package contains:
- index.html       -> Main page (RSVP form + realtime tracker).
- style.css        -> Pink balloons theme styling.
- script.js        -> Local-storage attendance logic, CSV export, and realtime syncing across tabs.

How it works (local-only version):
- Entries are saved to your browser's localStorage under the key `therese_attendance_v1`.
- The tracker shows newest entries first. Other browser tabs/windows on the same device will update in realtime via BroadcastChannel or storage events.
- Use "Download Attendance (CSV)" to export the guest list as a CSV file you can open in Excel or Google Sheets.
- If later you want Google Sheets integration, you can ask me to convert this to send entries to your sheet / Apps Script web app.

How to use:
1. Extract the zip and open `index.html` in a browser (Chrome, Edge, Firefox, Safari).
2. Fill out the RSVP form and submit. Entries will appear immediately in the tracker.
3. To share the live tracker with others across devices, host the files on a simple static host (GitHub Pages, Netlify, Vercel, or your own web host). Note: localStorage is per-browser — guests on other devices won't see each other's entries unless the site is hosted and you add a server or Google integration.
4. To import to Google Sheets later, download the CSV and upload or copy entries.

Files in this ZIP are safe and client-only (no external servers required).
