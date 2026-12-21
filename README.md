# Luxiao Xu’s Academic Website

Open `index.html` to view the English CV. Use the navigation to switch pages or change the language. Press Ctrl + K or ⌘ + K to search the current language. On the CV page, choose **Print CV** to print or save a PDF.

## Updating the content

- `profile.js` holds the name, contact details, education, research interests, publications, projects, awards, and skills. Use `['中文', 'English']` for translated content and a single string for content shared by both languages.
- To add a publication, copy an entry to the top of `papers` and update `title`, `authors`, `detail`, `date`, `doi`, and `url`. Use `detail` for the journal or conference name. The CV and Publications pages use the same list.
- `projects` holds the research summaries, and `repositories` lists the code repositories. The two current summaries are based on the corresponding abstracts.
- Update the page title and search description in `index.html` when the name or affiliation changes.
- `assets/site.css` controls the screen and A4 print styles. `assets/site.js` handles navigation, search, and themes. `assets/pattern.js` draws an illustrative antenna radiation pattern.

## Interactive research note

Open [Research Notes](blog/index.html) or [研究笔记](zh/blog/index.html) and select the illustrated card to open the combined conference and journal note in [English](blog/beam-shaping/index.html) or [Chinese](zh/blog/beam-shaping/index.html). The note covers direct phase compensation, pencil-beam steering and PSO synthesis of a flat-top beam. The [PSO example](blog/pso/index.html) and [中文算例](zh/blog/pso/index.html) open the same article and run a default optimization locally. Select a numbered element to inspect its amplitude and phase before and after optimization.

- `assets/topics.js` draws the cover and links the note directory to the article.
- `assets/array.js` computes a 17-element array factor and the weighted least-squares design for the flat-top beam.
- `assets/pso.js` optimizes all 17 amplitudes and 17 phase offsets together. The example objective combines in-band ripple and peak stopband level. The model uses illustrative parameters and a fixed random seed.
- `assets/pso-view.js` manages the optimization controls and convergence chart. The article and plot are in `assets/notes.js`, with the waveguide illustration in `assets/waveguide.js`.

## Page URLs

The site uses relative paths and opens directly in a browser without dependencies or a build step. The root and `cv/` open the English CV, and `zh/cv/` opens the Chinese CV. Keep the same directory structure when deploying to GitHub Pages.

Before publishing, confirm that you want the email address visible and that the GitHub link points to the intended account.
