# Gururajasekar P · Software Engineering Portfolio

An interactive 3D portfolio for a Chennai-based computer science undergraduate focused on Java backend engineering. The Vite application includes recruiter-facing project summaries, three technical case studies, certifications, an academic timeline, and direct contact options.

## Local development

Use Node.js 22.12 or later with npm.

```sh
npm install
npm run dev
npm run lint
npm run typecheck
npm run build
npm run preview
```

Vite prints the local URL when the development server starts. The production build is written to `dist/`.

## Update content

| Content | Source |
| --- | --- |
| Profile, academic year, CGPA, contact information, and award | `src/data/profile.ts` |
| Skill groups and highlighted technologies | `src/data/skills.ts` |
| Project descriptions, statuses, workflows, and case studies | `src/data/projects.ts` |
| Verified public repository snapshot and curated summaries | `src/data/repositories.ts` |
| Academic entries | `src/data/education.ts` |
| Certifications, optional previews, and verified credential URLs | `src/data/certifications.ts` |
| Résumé download | `public/resume.pdf` |

Replacing `public/resume.pdf` updates the download. Restart the dev server or rebuild after adding or removing the file. The public site links directly to the supplied document, so review the PDF itself for personal details before publishing.

Copy `.env.example` to `.env.local` for local overrides. Set `VITE_PUBLIC_PHONE` only when the number should be shown in the contact section. Client-side Vite variables are public.

The GitHub service checks each featured repository and loads its public language and description. When the API is rate-limited or unreachable, the site uses the verified snapshot. A repository that returns 404 is removed from the live results. Curated one-line project summaries fill gaps where GitHub has no repository description.

## Vercel deployment

1. Import the project into Vercel and select the Vite preset.
2. Use `npm run build` and the `dist` output directory. The supplied `vercel.json` covers direct visits to client-side routes.
3. Set `VITE_SITE_URL` to the production HTTPS origin before building. Vite uses it to generate `robots.txt`, a sitemap with all public page URLs, and an absolute Open Graph image URL.
4. After deploying, check a direct visit to `/projects/api-change-radar`, the résumé download, and `/sitemap.xml`.

Without a production origin, the sitemap contains no URLs. No deployment has been performed from this workspace.

## Visual assets

The supplied photograph at `public/images/gururajasekar.jpg` appears in the 3D hero, About section, and social preview. The hero uses native CSS perspective and pointer-driven depth. The generated illustrations below are retained as alternate artwork, with the skyline still used in Contact. The project previews are coded illustrations with example data and are labeled in the interface. Project preview components live in `src/assets/projects/`. The custom GP mark lives at `public/favicon.svg`.

Shared image prompt: “Original premium cinematic Japanese anime editorial background painting for professional portfolio, restrained navy #070B14 cyan and amber, intricate architectural linework, soft filmic light, no writing or logos. Recurring fictional young Indian developer with medium brown skin, wavy black hair, slim dark glasses and charcoal hoodie when visible.”

| Asset | Scene appended to the shared prompt |
| --- | --- |
| `public/images/hero.webp`, `public/images/hero-small.webp` | Wide 3:2 hero, side profile working at a desk with laptop and monitor, warm desk lamp, rainy Japanese skyline through tall windows, character center-right |
| `public/images/about.webp` | Portrait 4:5, three-quarter face of the developer near a rainy apartment window, head and shoulders, contemplative expression, subtle amber rim light |
| `public/images/contact.webp` | Wide panoramic contact background, back view of the developer standing on the right overlooking a quiet rainy Japanese skyline, dark negative space on the left |
| `public/images/city.webp` | Wide atmospheric background, rainy nighttime Japanese skyline with layered rooftops and mist, no foreground character |

## Accessibility and motion

The navigation includes a skip link, current-section state, and an Escape-dismissible mobile menu. Motion is reduced according to the operating system preference. The hero responds to desktop pointer movement and retains a static 3D pose when reduced motion is enabled. Project case studies show feature status and use readable HTML workflow diagrams.
