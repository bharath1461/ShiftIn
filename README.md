# ShiftIn

ShiftIn is a responsive web app for students looking for part-time work and employers hiring for shifts.

[![Watch the ShiftIn demo showing a student finding an evening shift and an employer shortlisting their application](brag-output/brag.jpg)](https://raw.githubusercontent.com/bharath1461/ShiftIn/main/brag-output/brag.mp4)

**[Watch the 18-second demo](https://raw.githubusercontent.com/bharath1461/ShiftIn/main/brag-output/brag.mp4)** · MP4 · 1080p

## Try the demo

Choose **Try demo** under **Find a job** or **Hire students** on the welcome screen. Signed-in users can open **Settings → Try demo**. Use **Settings** to switch demo roles or **Exit demo** to return.

- Students can search by location, role or company, filter shifts, bookmark jobs and submit sample applications.
- Employers can post sample jobs, review applicants by listing and shortlist or reject candidates.

Demo data lives in memory. Reloading, changing demo roles or exiting resets it. Demo mode skips authentication, database calls and file uploads. Outside the demo, bookmarks are stored per profile in the current browser.

## Run locally

1. Clone the project and enter the repository.

   ```sh
   git clone https://github.com/bharath1461/ShiftIn.git
   cd ShiftIn
   ```

2. On a fresh checkout, run `npm run build` to generate the ignored `src/env.js`. The demo needs no credentials. The build overwrites that file, so keep any existing local configuration before regenerating it.
3. Run `npm run dev` and open the local address printed by the server.

## Project layout

- `src/app.js` and `src/router.js` manage sessions and hash routes.
- `src/screens/` contains the welcome, account, student and employer screens. Shared navigation and cards live in `workspace.js`.
- `src/lib/demo.js` holds sample profiles, jobs and applications.
- `src/lib/supabase.js` and `src/lib/auth.js` handle live data and email authentication. The database schema is in `db/schema.sql`.
- `style.css` and `workspace.css` define typography, forms, the responsive sidebar and mobile navigation. The lime accent is `#D5F663`.
- `icons/` and `fonts/` contain local assets and font licenses.

## Live configuration

The build reads `SUPABASE_URL` and `SUPABASE_ANON_KEY`. Configure email authentication and the storage buckets used by the app before testing live accounts. The current document verification integration also reads `GROQ_API_KEY` in the browser. Generated client configuration is public. Move private API calls to a server before using private keys.

## Copyright and permissions

Copyright © 2026 Bharath ([@bharath1461](https://github.com/bharath1461)). All rights reserved.

You’re welcome to explore the demo and share a link to this repository. Please request written permission before reusing ShiftIn’s original code, artwork or branding in another project. See [LICENSE](LICENSE) for the terms and third-party exceptions.
