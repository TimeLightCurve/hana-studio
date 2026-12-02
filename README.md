# Hana Studio

A Next.js photography and art-direction portfolio with a password-protected editor. The included work, studio portrait, biography, and contact address are illustrative content. Replace them in the editor before publication.

## Run locally

Use Node 22.13 or newer. Install dependencies with `npm ci`, then run `npm run dev`. Open the local URL printed by Next.js. The editor is at `/admin`.

Set `ADMIN_PASSWORD` to a strong unique value in `.env.local` and restart the server. This workspace already has a generated local password in that file. The file is excluded from Git. A fresh checkout can copy `.env.example` to `.env.local`. Rotating the password invalidates existing sessions.

## Edit the portfolio

In **Projects**, add up to eight projects, upload an image, edit its description and case study, and move it up or down. The first project is featured on arrival. Changing a project's URL slug changes its public link. In **Studio**, update the hero, biography, studio image, disciplines, email, and optional testimonial. Select **Publish changes** to make the draft visible to visitors.

## Production

Run `npm run build` and `npm start` on a single Node server behind HTTPS. Set `ADMIN_PASSWORD` in the host environment. Mount a writable persistent directory for `PORTFOLIO_DATA_DIR` (defaults to `./data`). Back up the entire directory, including `portfolio.json` and `uploads/`. Text changes are written atomically and the editor checks for conflicting revisions. Uploaded images are converted to WebP. Local disk storage requires a persistent volume across redeployments.

Run `npm run lint` to check the source. Instrument Serif is self-hosted with its license in `public/fonts/OFL.txt`.
