# afif-site

Personal website, built for fun. React + Vite.

## Run it
```
npm install
npm run dev
```

## Edit content
All text, projects, notes and links live in `src/data.js`. Swap the `#` links for real URLs.

## Deploy (GitHub Pages)
1. Push this folder to a GitHub repo, branch `main`.
2. Repo Settings > Pages > Source: GitHub Actions.
3. The workflow in `.github/workflows/deploy.yml` builds and publishes on every push.
