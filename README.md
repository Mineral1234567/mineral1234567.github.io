# Luxiao Xu’s Academic Website

Open `index.html` to view the English CV. Use the navigation to switch pages or change the language. Press Ctrl + K or ⌘ + K to search the current language. On the CV page, choose **Print CV** to print or save a PDF.

## Updating the content

- `profile.js` holds the name, contact details, education, research interests, publications, projects, awards, and skills. Use `['中文', 'English']` for translated content and a single string for content shared by both languages.
- To add a publication, copy an entry to the top of `papers` and update `title`, `authors`, `detail`, `date`, `doi`, and `url`. Use `detail` for the journal or conference name. The CV and Publications pages use the same list.
- `projects` holds the research summaries, and `repositories` lists the code repositories. The two current summaries are based on the corresponding abstracts.
- Update the page title and search description in `index.html` when the name or affiliation changes.
- `assets/site.css` controls the screen and A4 print styles. `assets/site.js` handles navigation, search, and themes. `assets/pattern.js` draws an illustrative antenna radiation pattern.

## Page URLs

The site uses relative paths and opens directly in a browser without dependencies or a build step. The root and `cv/` open the English CV, and `zh/cv/` opens the Chinese CV. Keep the same directory structure when deploying to GitHub Pages.

Before publishing, confirm that you want the email address visible and that the GitHub link points to the intended account.
