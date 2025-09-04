# DevOps Mastery - Online Dashboard (Static Site)

This repository is a ready-to-deploy static dashboard optimized for GitHub Pages.

## How to deploy to GitHub Pages (quick)
1. Create a new GitHub repository (public) named `devops-mastery-dashboard` (or any name).
2. Push all files from this folder to the `main` branch of the repo.
3. On GitHub: Settings -> Pages -> Select branch `main` and folder `/ (root)` -> Save.
4. Wait ~1-2 minutes, then visit `https://<your-username>.github.io/<repo-name>/`

## Optional: Use GitHub Actions to auto-deploy
- This repo includes a sample workflow `.github/workflows/deploy.yml` using `gh-pages`. You may need to update it or use `peaceiris/actions-gh-pages` for a complete workflow.

## Features
- Roadmap (52 weeks)
- Quizzes (interactive, local scoring)
- Projects list with guides
- Resume download & portfolio template
- LocalStorage-based progress save (no login required)

To enable GitHub OAuth for saving progress to your account, you'll need a small backend to handle OAuth token exchange. This static site intentionally keeps things simple and privacy-friendly by using localStorage.
