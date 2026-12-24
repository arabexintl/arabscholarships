# Arab Scholarships

Live on GitHub Pages under arabexinternational.com. The web path follows the repository name.

- `index.html`: Arab Scholarships landing page
- `studyinsaudi/`: Study in Saudi portal
- `studyinqatar/`: Study in Qatar section. Application deadlines are set in `site.js`; the closing status on every page follows them.
- `studyinuae/`, `studyinkuwait/`, `studyinoman/`: one page per country. Styles and the form are in `shared/`; closing times are the `data-closes` values in each page. All three are marked "Coming soon" and not linked from the landing page for now; the pages are kept with their content. To open one, link it from the landing page, restore its level line (UAE: "Degree and PhD", Kuwait: "Degree or Arabic") and remove its `noindex` tag. Confirm Oman's scholarship first.
