<<<<<<< HEAD
# Yosef Sewnet Portfolio

This is a static React + TypeScript portfolio built with Vite.

## Local development

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
```

The production-ready files are generated in `dist/`.

## Deploy on Netlify

This repository includes a `netlify.toml` file, so Netlify will use the correct settings automatically.

### Option 1: Connect the Git repository

1. Push this project to GitHub.
2. In Netlify, choose **Add new site** -> **Import an existing project**.
3. Connect your GitHub account and select this repository.
4. Netlify should detect:
   - Build command: `npm run build`
   - Publish directory: `dist`
5. Click **Deploy site**.

Every new push to your main branch will trigger a fresh deployment.

### Option 2: Manual drag-and-drop deploy

1. Run:

```bash
npm run build
```

2. Open Netlify's manual deploy page.
3. Drag the `dist/` folder into Netlify.

## Custom domain

After the first deploy, you can attach your own domain from the Netlify site dashboard under **Domain management**.
=======
# my_website
Personal website
>>>>>>> d22ea97c804f9cd547b0c7a41089cf31e429a772
