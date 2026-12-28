# Arab Scholarships

Live on GitHub Pages under arabexinternational.com. The web path follows the repository name.

- `index.html`: Arab Scholarships landing page
- `studyinsaudi/`: Study in Saudi portal
- `studyinqatar/`: Study in Qatar section. Application deadlines are set in `site.js`; the closing status on every page follows them.
- `studyinuae/`, `studyinkuwait/`, `studyinoman/`: one page per country. Styles and the form are in `shared/`; closing times are the `data-closes` values in each page. All three are marked "Coming soon" and not linked from the landing page for now; the pages are kept with their content. To open one, link it from the landing page, restore its level line (UAE: "Degree and PhD", Kuwait: "Degree or Arabic") and remove its `noindex` tag. Confirm Oman's scholarship first.

The small rounded WhatsApp channel tab is in the top strip of every page except Study in Saudi, where it is in the desktop header menu. Its style is in `shared/lang.css`.

## Malayalam

The landing page and the Qatar, UAE, Kuwait and Oman pages are written in English and shown in Malayalam by `shared/lang.js`. The translations are in `ml.js` (landing page), `studyinqatar/ml.js` and `shared/ml.js` (UAE, Kuwait, Oman). Each entry is the exact English text of one block, so when you change English text on a page, change its entry too. Without that, the block shows in English. Add `?lang=ml` to a link to open the page in Malayalam. The Study in Saudi portal has its own translations inside its page.
