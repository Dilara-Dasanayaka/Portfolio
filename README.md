# Dilara Dasanayaka’s portfolio

A static portfolio for GitHub Pages. The browser reads [portfolio.json](portfolio.json) for the visible profile, portrait, projects, skills, and contact links. Edit that file to update the site.

## Fill in the portfolio

The portrait uses `GitHub.webp`, an optimized copy of `GitHub.png`. The browser tab icon uses `favicon.png`, a small crop of the same portrait. Contact appears when you add an email address or a link.

| JSON key | What to enter |
| --- | --- |
| `name` | Display name |
| `intro` | A short description of what Dilara does |
| `portrait` | An object with `src` and `alt`, or `null` to use initials |
| `about` | An array of paragraphs |
| `projects` | An array of projects with a `title` and optional `description`, `question`, `methods`, `finding`, `metrics`, `image`, `tags`, and `links` |
| `skills` | An array of groups with `group`, an `items` array, and optional `summary`, `icon`, and `kind` |
| `contact` | An object with `email` and a `links` array |

Here is an example to adapt. The project and skills are sample content.

```json
{
  "name": "Dilara Dasanayaka",
  "intro": "Statistics portfolio",
  "portrait": {
    "src": "GitHub.webp",
    "alt": "Illustrated portrait of Dilara Dasanayaka"
  },
  "about": ["Write a short introduction in Dilara’s own words."],
  "projects": [
    {
      "title": "Project title",
      "description": "Describe the project and Dilara’s contribution.",
      "question": "State the question the analysis answers.",
      "methods": "Describe the statistical methods and data used.",
      "finding": "Summarize the main finding and any important limitations.",
      "metrics": [
        {
          "label": "Sample size",
          "value": "250",
          "context": "Observations included after cleaning"
        }
      ],
      "image": {
        "src": "assets/project.webp",
        "alt": "Describe what the chart shows.",
        "caption": "Describe the data or add a source credit."
      },
      "tags": ["Research", "Presentation"],
      "links": [{ "label": "View project", "url": "https://example.com/project" }]
    }
  ],
  "skills": [{ "group": "Tools", "items": ["Excel", "PowerPoint"] }],
  "contact": {
    "email": "",
    "links": []
  }
}
```

Create an `assets/` folder when you add project images. Use a square portrait. Project figures retain their original proportions so chart labels and axes stay visible. Image paths are relative to `portfolio.json`, so use `assets/project.webp` without a leading slash. A direct public HTTPS image URL also works. Keep public site files limited to the material Dilara wants to share.

Skill icons support `inference`, `regression`, `learning-models`, `time-series`, `visualization`, `web`, and `study`. Set `kind` to `learning` to give a group a full-width layout for topics Dilara is currently studying.

## Preview locally

Run this in the folder containing `index.html`, then open [localhost:8000](http://localhost:8000/). The local server lets the browser fetch the JSON over HTTP.

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

## Publish on GitHub Pages

1. Push the files in this folder to the root of the `main` branch.
2. In GitHub, open **Settings → Pages** for the repository.
3. Under **Build and deployment**, choose **Deploy from a branch** and select **main → / (root)**. Save.
4. Once GitHub finishes deploying, use the address shown on the Pages settings screen. For the current remote, the expected project address is `https://dilara-dasanayaka.github.io/Portfolio/`.

A commit to `main` updates the site. There is no build command or backend to run. [GitHub’s publishing setup](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Free hosting and privacy

- **Public repository**. Use GitHub Pages with the included `github.io` address. Keep the JSON and a few optimized images in the repository. GitHub Free supports Pages for public repositories. [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)
- **Private repository**. Use Cloudflare Pages’ free static hosting with the GitHub integration. Choose `main`, select no framework, leave the build command blank, and use `.` as the output directory. The `pages.dev` site and the files it serves are publicly accessible. [Cloudflare Pages Git integration](https://developers.cloudflare.com/pages/get-started/git-integration/)
- **External storage**. Supabase Free offers a database and file storage, but its free projects can pause after low activity. Keep the portfolio’s JSON and essential images with the static site if you want them available without relying on an active database. [Supabase project pausing](https://supabase.com/docs/guides/platform/free-project-pausing)
