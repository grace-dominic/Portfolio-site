# Grace Ashioma — Portfolio

Static portfolio website (HTML, CSS, JavaScript). No build step, no frameworks.

## Folder structure

```
grace-ashioma-portfolio/
├── index.html                 the whole site
├── css/style.css              all styles (palette + fonts at the top)
├── js/main.js                 nav, reveals, counters, carousels, filters, lightbox
└── assets/
    ├── img/grace-ashioma.webp     portrait (plum backdrop)
    ├── img/grace-ashioma-cv.webp  CV preview image (opens in the on-page viewer)
    ├── work/                      10 work-sample screenshots
    ├── playbooks/                 3 preview pages per playbook (12 images)
    └── docs/                      the four full playbook PDFs
```

## Publish on GitHub Pages

1. Sign in to GitHub and create a new **public** repository, e.g. `grace-ashioma`
   (or `<username>.github.io` if you want the site at the root address).
2. On the new repo page choose **uploading an existing file**.
3. Drag in the *contents* of this folder (`index.html`, `css`, `js`, `assets`, `README.md`),
   so `index.html` sits at the top level of the repo, not inside a sub-folder. Click **Commit changes**.
4. Go to **Settings → Pages**. Under *Build and deployment* set **Source: Deploy from a branch**,
   **Branch: main**, folder **/ (root)**, then **Save**.
5. Wait 1–2 minutes. The site will be live at
   `https://<username>.github.io/grace-ashioma/` (or `https://<username>.github.io/` for a `<username>.github.io` repo).

To update later: edit or re-upload the changed file in the repo; Pages redeploys automatically.

Optional custom domain: Settings → Pages → *Custom domain*, then add the DNS records GitHub shows.

## Editing quick reference

- **Colours:** `css/style.css`, `:root` block (`--plum`, `--gold`, `--ivory`, `--clay`).
- **No contact details:** this version shows no email, phone, WhatsApp or LinkedIn, and the CV preview has its contact line covered.
- **CV:** the CV is shown as a preview, not a download. To update it, replace
  `assets/img/grace-ashioma-cv.webp` with a new image of the CV (same file name).
- **Case study autoplay:** slides advance every 4.5 s; change `DELAY` in `js/main.js`.
