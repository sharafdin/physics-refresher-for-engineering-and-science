// Shared parts of every page: header, sidebar, footer, table of contents,
// equations, and search. Each page is a plain HTML
// file whose <body data-root="../../"> says how far it sits from the site root.
//
// To add a chapter or a page, add it to CHAPTERS or the link lists below.
(function () {
  "use strict";

  const SITE_TITLE = "Physics Foundations";
  const REPO_URL = "https://github.com/sharafdin/physics-foundations/";
  const MATHJAX_URL =
    "https://cdn.jsdelivr.net/npm/mathjax@3.2.2/es5/tex-mml-chtml.js";

  // [folder, sidebar label]; each folder has index.html (lesson) and quiz.html.
  const CHAPTERS = [
    ["01-scientific-foundations", "Scientific Foundations"],
    ["02-motion-one-dimension", "Motion in One Dimension"],
    ["03-motion-two-dimensions", "Motion in Two Dimensions"],
    ["04-forces-newtons-laws", "Forces and Newton's Laws"],
    ["05-applications-newtons-laws", "Applications of Newton's Laws"],
    ["06-work-energy-power", "Work, Energy, and Power"],
    ["07-momentum-collisions", "Momentum and Collisions"],
    ["08-rotational-motion", "Rotational Motion"],
    ["09-oscillations", "Oscillations"],
    ["10-waves-sound", "Waves and Sound"],
    ["11-light-optics", "Light and Optics"],
    ["12-electric-charge-fields", "Electric Charge and Fields"],
    ["13-electric-circuits", "Electric Circuits"],
  ];
  const TOP_LINKS = [
    ["index.html", "Home"],
    ["pages/about.html", "About This Book"],
  ];
  const MORE_LINKS = [
    ["pages/references.html", "References"],
    ["pages/contact.html", "Contact"],
  ];

  // Addresses from the earlier versions of the site (?p=about/ and so on).
  const OLD_ROUTES = {
    "about/": "pages/about/",
    "contact/": "pages/contact/",
    "course-description/": "pages/about/",
    "pages/course-description/": "pages/about/",
    "faq/": "pages/about/",
    "pages/faq/": "pages/about/",
    "feedback/": "pages/contact/",
    "pages/feedback/": "pages/contact/",
    "references/": "pages/references/",
    "pages/": "pages/about/",
    "search/": "pages/search/",
    "learning-graph/": "",
    "sims/": "",
    "sims/graph-viewer/": "",
  };
  const LEGACY_PAGE_FILES = {
    "pages/about/": "pages/about.html",
    "pages/contact/": "pages/contact.html",
    "pages/references/": "pages/references.html",
    "pages/search/": "pages/search.html",
  };

  const MAX_SEARCH_RESULTS = 30;
  const FIELD_BOOST = { title: 3, content: 1 };

  const root = document.body.dataset.root || "";
  const url = (path) => root + path;

  // ---- helpers --------------------------------------------------------------

  function element(tag, attrs, text) {
    const node = document.createElement(tag);
    for (const [name, value] of Object.entries(attrs || {}))
      node.setAttribute(name, value);
    if (text !== undefined) node.textContent = text;
    return node;
  }

  // "/book/chapters/x/index.html" and "/book/chapters/x/" name the same page.
  const samePage = (a, b) =>
    a.replace(/index\.html$/, "") === b.replace(/index\.html$/, "");

  // ---- old ?p= addresses ----------------------------------------------------

  function redirectOldAddress() {
    const old = new URLSearchParams(location.search).get("p");
    if (old === null) return false;
    let route = old.replace(/^\/+/, "");
    if (route && !route.endsWith("/")) route += "/";
    if (route in OLD_ROUTES) route = OLD_ROUTES[route];
    if (route in LEGACY_PAGE_FILES) {
      location.replace(url(LEGACY_PAGE_FILES[route]) + location.hash);
      return true;
    }
    const quiz = /^chapters\/([^/]+)\/quiz\/$/.exec(route);
    if (quiz && CHAPTERS.some(([folder]) => folder === quiz[1])) {
      location.replace(url(`chapters/${quiz[1]}/quiz.html`) + location.hash);
      return true;
    }
    location.replace(url(route + "index.html") + location.hash);
    return true;
  }

  // ---- header, sidebar, footer -------------------------------------------

  function buildHeader() {
    const header = document.querySelector(".topbar");
    const menu = element(
      "button",
      {
        class: "menu",
        type: "button",
        "aria-label": "Chapters",
        "aria-expanded": "false",
      },
      "Menu",
    );
    const brand = element("a", { class: "brand", href: url("index.html") });
    brand.append(
      element("img", {
        src: url("assets/img/android-chrome-192x192.png"),
        alt: "",
      }),
      element("span", {}, SITE_TITLE),
    );
    const search = element("form", {
      class: "search",
      action: url("pages/search.html"),
      method: "get",
      role: "search",
    });
    search.append(
      element("input", {
        type: "search",
        name: "q",
        placeholder: "Search",
        "aria-label": "Search",
      }),
    );
    const repo = element("a", {
      class: "repo",
      href: REPO_URL,
      "aria-label": "GitHub Repo",
    });
    repo.innerHTML =
      '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0C3.6 0 0 3.6 0 8c0 3.5 2.3 6.5 5.5 7.6.4.1.7-.2.7-.4v-1.4c-2.2.5-2.7-1-2.7-1-.4-.9-.9-1.2-.9-1.2-.7-.5.1-.5.1-.5.8.1 1.2.8 1.2.8.7 1.2 1.9.9 2.3.7.1-.5.3-.9.5-1.1-1.8-.2-3.6-.9-3.6-4 0-.9.3-1.6.8-2.1-.1-.2-.4-1 .1-2.1 0 0 .7-.2 2.2.8a7.7 7.7 0 0 1 4 0c1.5-1 2.2-.8 2.2-.8.4 1.1.2 1.9.1 2.1.5.6.8 1.3.8 2.1 0 3.1-1.9 3.7-3.6 3.9.3.3.6.8.6 1.5v2.2c0 .2.3.5.7.4A8 8 0 0 0 16 8c0-4.4-3.6-8-8-8z"/></svg>';
    repo.append(" GitHub Repo");
    header.replaceChildren(menu, brand, search, repo);
    menu.addEventListener("click", () => {
      const open = document.body.classList.toggle("nav-open");
      menu.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  function navLink(path, label, className) {
    const attrs = { href: url(path) };
    if (className) attrs.class = className;
    return element("a", attrs, label);
  }

  function navGroup(label, children, options) {
    const details = element(
      "details",
      options.className ? { class: options.className } : {},
    );
    const summary = element("summary");
    summary.append(options.href ? navLink(options.href, label) : label);
    details.append(summary, ...children);
    return details;
  }

  function buildSidebar() {
    const chapters = CHAPTERS.map(([folder, label], index) =>
      navGroup(
        `${index + 1} - ${label}`,
        [
          navLink(`chapters/${folder}/index.html`, "Lesson", "lesson"),
          navLink(`chapters/${folder}/quiz.html`, "Quiz", "quiz"),
        ],
        { className: "sub" },
      ),
    );
    const chapterList = navGroup("Chapters", chapters, {
      href: "chapters/index.html",
    });
    chapterList.open = true;
    const more = element("div", { class: "sidenav-more" });
    more.append(...MORE_LINKS.map(([path, label]) => navLink(path, label)));
    document
      .querySelector(".sidenav")
      .replaceChildren(
        element(
          "a",
          { class: "sidenav-home", href: url("index.html") },
          SITE_TITLE,
        ),
        ...TOP_LINKS.map(([path, label]) => navLink(path, label)),
        chapterList,
        more,
      );
  }

  function markActiveLink() {
    for (const link of document.querySelectorAll(
      ".sidenav a:not(.sidenav-home)",
    )) {
      if (!samePage(new URL(link.href).pathname, location.pathname)) continue;
      link.classList.add("active");
      for (let node = link.parentElement; node; node = node.parentElement) {
        if (node.tagName === "DETAILS") node.open = true;
      }
    }
  }

  function buildFooter() {
    const footer = document.querySelector(".site-footer");
    footer.innerHTML =
      `<p>© 2026 Sharafdin Yusuf. <em>${SITE_TITLE}</em> is licensed under ` +
      '<a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" rel="license">CC BY-NC-SA 4.0</a>: ' +
      "free to share and adapt for non-commercial use, with credit, under the same license. " +
      `<a href="${REPO_URL}blob/main/LICENSE">Full license</a>.</p>`;
  }

  function addEditLink() {
    const source = document.body.dataset.source;
    if (!source) return;
    const paragraph = element("p", { class: "edit" });
    paragraph.append(
      element(
        "a",
        { href: `${REPO_URL}blob/main/${source}` },
        "Edit this page",
      ),
    );
    document.getElementById("content").append(paragraph);
  }

  // ---- table of contents ----------------------------------------------------

  function buildToc() {
    const toc = document.querySelector(".toc");
    const headings = Array.from(
      document.querySelectorAll("#content article :is(h1, h2, h3, h4, h5, h6)"),
    ).filter(
      (heading) =>
        heading.id &&
        !heading.classList.contains("page-title") &&
        !heading.classList.contains("visually-hidden"),
    );
    if (!headings.length) return;
    const top = element("ul");
    const stack = [{ level: 0, item: null, list: top }];
    for (const heading of headings) {
      const level = Number(heading.tagName[1]);
      while (stack.length > 1 && stack[stack.length - 1].level >= level)
        stack.pop();
      const parent = stack[stack.length - 1];
      if (!parent.list) {
        parent.list = element("ul");
        parent.item.append(parent.list);
      }
      const item = element("li");
      item.append(
        element("a", { href: "#" + heading.id }, heading.textContent),
      );
      parent.list.append(item);
      stack.push({ level, item, list: null });
    }
    toc.replaceChildren(element("p", {}, "Table of contents"), top);
  }

  // ---- equations ------------------------------------------------------------

  // MathJax loads only on pages with equations. Typesetting changes the page
  // height, so a jump to #anchor is repeated afterwards unless the reader scrolled.
  function loadMath() {
    if (!document.querySelector(".arithmatex")) return;
    const scrolledTo = window.scrollY;
    window.MathJax = {
      tex: {
        inlineMath: [
          ["$", "$"],
          ["\\(", "\\)"],
        ],
        displayMath: [
          ["$$", "$$"],
          ["\\[", "\\]"],
        ],
        processEscapes: true,
      },
      options: { ignoreHtmlClass: ".*|", processHtmlClass: "arithmatex" },
      startup: {
        pageReady() {
          return window.MathJax.startup.defaultPageReady().then(() => {
            const target =
              location.hash &&
              document.getElementById(
                decodeURIComponent(location.hash.slice(1)),
              );
            if (target && window.scrollY === scrolledTo)
              target.scrollIntoView();
          });
        },
      },
    };
    const script = element("script", { src: MATHJAX_URL, async: "" });
    script.addEventListener("error", () =>
      console.error("MathJax could not be loaded; equations show as TeX."),
    );
    document.head.append(script);
  }

  // ---- search ---------------------------------------------------------------

  function searchablePages() {
    const paths = [
      ...TOP_LINKS.map(([path]) => path),
      "chapters/index.html",
      ...CHAPTERS.flatMap(([folder]) => [
        `chapters/${folder}/index.html`,
        `chapters/${folder}/quiz.html`,
      ]),
      ...MORE_LINKS.map(([path]) => path),
    ];
    return [...new Set(paths)];
  }

  function tokenize(text) {
    return (text || "").toLowerCase().match(/[a-z0-9]+/g) || [];
  }

  function countTokens(text) {
    const counts = new Map();
    for (const token of tokenize(text))
      counts.set(token, (counts.get(token) || 0) + 1);
    return counts;
  }

  let searchIndex = null;

  function loadSearchIndex() {
    if (!searchIndex) {
      const parser = new DOMParser();
      searchIndex = Promise.all(
        searchablePages().map(async (path) => {
          const response = await fetch(url(path));
          if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
          const doc = parser.parseFromString(
            await response.text(),
            "text/html",
          );
          const article = doc.querySelector("#content article");
          const title = doc.title
            .replace(/ - Physics Foundations$/, "")
            .replace(/ \| .*$/, "");
          return {
            path,
            title,
            fields: {
              title: countTokens(title),
              content: countTokens(article ? article.textContent : ""),
            },
          };
        }),
      );
      searchIndex.catch(() => (searchIndex = null));
    }
    return searchIndex;
  }

  // Prefix matching: "mom" finds "momentum"; exact words score double.
  function score(doc, terms) {
    let total = 0;
    for (const term of terms) {
      for (const [field, boost] of Object.entries(FIELD_BOOST)) {
        for (const [token, count] of doc.fields[field]) {
          if (token.startsWith(term))
            total += count * boost * (token === term ? 2 : 1);
        }
      }
    }
    return total;
  }

  async function runSearch(query, results) {
    const terms = tokenize(query);
    if (!terms.length) {
      results.replaceChildren();
      return;
    }
    results.replaceChildren(element("li", {}, "Searching…"));
    let index;
    try {
      index = await loadSearchIndex();
    } catch (error) {
      console.error("Could not build the search index", error);
      const reason =
        location.protocol === "file:"
          ? "Search needs a web server. From the site folder, run python3 -m http.server 8000 and open http://localhost:8000/."
          : "Search is unavailable. Check your connection and try again.";
      results.replaceChildren(element("li", {}, reason));
      return;
    }
    if (results.dataset.query !== query) return;
    const hits = index
      .map((doc) => ({ doc, value: score(doc, terms) }))
      .filter((hit) => hit.value > 0)
      .sort((a, b) => b.value - a.value)
      .slice(0, MAX_SEARCH_RESULTS);
    results.replaceChildren(
      ...hits.map(({ doc }) => {
        const item = element("li");
        item.append(element("a", { href: url(doc.path) }, doc.title));
        return item;
      }),
    );
    if (!hits.length) results.append(element("li", {}, "No matching pages."));
  }

  function startSearch() {
    const input = document.getElementById("search-query");
    const results = document.getElementById("search-results");
    if (!input || !results) return;
    const search = () => {
      results.dataset.query = input.value;
      runSearch(input.value, results);
    };
    document
      .getElementById("search-form")
      .addEventListener("submit", (event) => event.preventDefault());
    input.addEventListener("input", search);
    input.value = new URLSearchParams(location.search).get("q") || "";
    document.querySelector(".topbar input[type=search]").value = input.value;
    if (input.value) search();
  }

  // ---- start ----------------------------------------------------------------

  if (redirectOldAddress()) return;
  buildHeader();
  buildSidebar();
  markActiveLink();
  buildFooter();
  addEditLink();
  buildToc();
  loadMath();
  startSearch();
})();
