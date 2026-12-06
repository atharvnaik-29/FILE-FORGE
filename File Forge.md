# File Forge

A polished browser-based local file manager inspired by the supplied Python CLI. File Forge supports creating, reading, editing, appending, overwriting, renaming, and deleting text files, with browser-local persistence.

## Run locally

This project is dependency-free and uses Python's built-in static server:

```bash
python3 -m http.server 3000 --bind 0.0.0.0
```

Then open `http://localhost:3000`.

## GitHub

Create a new GitHub repository, extract this ZIP into the repository folder, then run:

```bash
git init
git add .
git commit -m "Initial File Forge website"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
git push -u origin main
```

## Project files

- `index.html` — application markup
- `styles.css` — responsive visual design
- `app.js` — file operations, localStorage persistence, modals, and keyboard shortcuts
- `manus-routes.json` — route manifest
- `app.config.ts` — project branding metadata
- `dist/` — static publication output
