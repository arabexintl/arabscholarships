# Arab Scholarships

Live on GitHub Pages under arabexinternational.com. The web path follows the repository name.

- `index.html`: Arab Scholarships landing page
- `studyinsaudi/`: Study in Saudi portal
- `studyinqatar/`: Study in Qatar section. Application deadlines are set in `site.js`; the closing status on every page follows them.
- `studyinuae/`, `studyinkuwait/`, `studyinoman/`: one page per country. Styles and the form are in `shared/`; closing times are the `data-closes` values in each page. All three are marked "Coming soon" and not linked from the landing page for now; the pages are kept with their content. To open one, link it from the landing page, restore its level line (UAE: "Degree and PhD", Kuwait: "Degree or Arabic") and remove its `noindex` tag. Confirm Oman's scholarship first.

The WhatsApp channel tab is at the bottom of the landing page only, by the owner's choice.

## Malayalam

The landing page and the Qatar, UAE, Kuwait and Oman pages are written in English and shown in Malayalam by `shared/lang.js`. The translations are in `ml.js` (landing page), `studyinqatar/ml.js` and `shared/ml.js` (UAE, Kuwait, Oman). Each entry is the exact English text of one block, so when you change English text on a page, change its entry too. Without that, the block shows in English. Add `?lang=ml` to a link to open the page in Malayalam. The Study in Saudi portal has its own translations inside its page.

## Study in Saudi screens

`studyinsaudi/index.html` holds every screen in one file, and each screen has its own address: `#route`, `#route-abroad` (also iqama, women, madinah, science), `#steps`, `#step-1` to `#step-8`, `#questions`, `#institutions`, `#housing`, `#programs`, `#help`, `#apply-form`, `#guide`. `#guide-step-1` to `#guide-step-8`, `#opp-1` to `#opp-7` and `#family` open the full guide at that section. The short lessons and route answers are in `LES` (English and Malayalam) and repeat facts from the full guide: when a fact changes in the guide, change it in `LES` too. Labels in all 11 languages are in `STR` and `NEW`.

The home screen opens with a "First time here?" panel. Its button starts a five-stop tour of the menu (`startTour`), which never opens by itself. If a menu item is renamed or removed, change its stop there and its text (`tr1` to `tr5`) in `NEW`.
