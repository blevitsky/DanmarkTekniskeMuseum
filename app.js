const screen = document.querySelector("#screen");
const app = document.querySelector("#app");
const tabs = [...document.querySelectorAll(".tab")];
const backButton = document.querySelector("#backButton");
const planCount = document.querySelector("#planCount");

const state = {
  route: "home",
  routeStack: ["home"],
  selectedDecade: "1950",
  search: "",
  settings: {
    dark: false,
    motion: true,
    contrast: false,
    textSize: 1,
    language: "da",
    simple: false
  },
  savedEvents: []
};

const saved = JSON.parse(localStorage.getItem("dtm-settings") || "null");
if (saved) state.settings = { ...state.settings, ...saved };
const savedPlan = JSON.parse(localStorage.getItem("dtm-plan") || "null");
if (savedPlan?.savedEvents) state.savedEvents = savedPlan.savedEvents;

const events = [
  { id: "flight", date: "03 Jun", title: "Night Flight Lab", copy: "Aviation engines, navigation lamps, and cockpit instruments in motion.", tag: "18:30" },
  { id: "print", date: "18 Jun", title: "Machine Type Workshop", copy: "Letterpress machines, punch cards, and mechanical logic for families.", tag: "12:00" },
  { id: "radio", date: "09 Jul", title: "Signals From Denmark", copy: "Live radio archive with operators, coils, and early broadcast design.", tag: "16:15" },
  { id: "space", date: "22 Aug", title: "Rocket Room", copy: "A compact lecture on Danish space engineering and model launch systems.", tag: "20:00" }
];

const routes = ["home", "events", "history", "search", "settings"];

const archive = [
  { title: "Nimbus Motorcycle", type: "Transport", year: "1934" },
  { title: "Regnecentralen GIER", type: "Computing", year: "1961" },
  { title: "Danish Wind Prototype", type: "Energy", year: "1978" },
  { title: "SAS Cockpit Panel", type: "Aviation", year: "1958" },
  { title: "Telephone Switchboard", type: "Signals", year: "1922" },
  { title: "Steam Dynamo", type: "Industry", year: "1909" }
];

const decades = {
  "1900": { title: "Steam, steel, and public power", copy: "Machines become civic infrastructure: dynamos, turbines, switchboards, and the first industrial rhythms of modern Denmark.", shape: "rocket", search: "industry" },
  "1930": { title: "Mobility becomes identity", copy: "Bicycles, motorcycles, aircraft graphics, and crisp signage make engineering visible in daily life.", shape: "bike", search: "transport" },
  "1950": { title: "Control rooms and cold light", copy: "Aviation panels, radio systems, calculators, and precise operating surfaces define the museum's mid-century logic.", shape: "plane", search: "aviation" },
  "1970": { title: "Computers enter the workshop", copy: "Pixel displays, punched tape, and early digital systems change the look and tempo of invention.", shape: "rocket", search: "computing" },
  "1990": { title: "Networks shrink the world", copy: "Domestic screens, satellites, and microchips pull the archive into a new visual language.", shape: "plane", search: "signals" }
};

function html(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function persistSettings() {
  state.settings.textSize = Math.max(1, Number(state.settings.textSize) || 1);
  localStorage.setItem("dtm-settings", JSON.stringify(state.settings));
  document.body.classList.toggle("dark", state.settings.dark);
  document.body.style.fontSize = `${state.settings.textSize}rem`;
  document.body.style.filter = state.settings.contrast ? "contrast(1.08)" : "";
  document.body.classList.toggle("simple", state.settings.simple);
}

function persistPlan() {
  localStorage.setItem("dtm-plan", JSON.stringify({ savedEvents: state.savedEvents }));
  updateChrome();
}

function updateChrome() {
  tabs.forEach(tab => tab.classList.toggle("active", tab.dataset.route === state.route));
  if (backButton) backButton.hidden = state.route === "home";
  if (planCount) planCount.textContent = state.savedEvents.length;
}

function setRoute(route, push = true) {
  if (!route || !routes.includes(route)) return;
  const previousRoute = state.route;
  state.route = route;
  if (push && route !== previousRoute) state.routeStack.push(route);
  updateChrome();
  showLoading(() => {
    render();
    screen.focus({ preventScroll: true });
  });
  if (push) history.pushState({ route }, "", `#${route}`);
}

function showLoading(done) {
  screen.innerHTML = `<div class="loader" aria-live="polite"><span aria-label="Loading"></span></div>`;
  window.setTimeout(done, state.settings.motion ? 220 : 40);
}

function shell(label, title, copy, body) {
  return `
    <div class="section-head">
      <div class="vertical-label">${label}</div>
      <div>
        <div class="kicker">Danmarks Tekniske Museum</div>
        <h1>${title}</h1>
        ${copy ? `<p class="intro">${copy}</p>` : ""}
      </div>
    </div>
    ${body}
  `;
}

function renderHome() {
  const featureCards = [
    {
      title: "Computing archive",
      tag: "Digital",
      copy: "Flat color, pixel illustration, and a quiet grid built for scanning.",
      icon: "symbol-computer",
      route: "search",
      search: "computing"
    },
    {
      title: "Energy machines",
      tag: "Power",
      copy: "Flat color, pixel illustration, and a quiet grid built for scanning.",
      icon: "symbol-dynamo",
      route: "history",
      decade: "1900"
    },
    {
      title: "Signal room",
      tag: "Radio",
      copy: "Flat color, pixel illustration, and a quiet grid built for scanning.",
      icon: "symbol-signal",
      route: "search",
      search: "signals"
    }
  ];
  const simple = state.settings.simple;

  return `
    <section class="hero action" data-route="events" data-action="route" data-toast="Opening current exhibition">
      <div class="hero-index pixel-font">01 / Permanent collection</div>
      <div class="kicker">Current Exhibition</div>
      <h1>Pixel Works</h1>
      <p class="intro">${simple ? "See machines, planes, computers, and inventions in one easy museum route." : "Engines, aircraft, computers, and everyday machines rebuilt as living museum signage."}</p>
    </section>
    <div class="quick-actions" aria-label="Visit shortcuts">
      <button class="quick-button action" data-route="events" data-action="route">
        <strong>Tickets</strong><span>Today</span>
      </button>
      <button class="quick-button action" data-route="history" data-action="decade-route" data-decade="1930">
        <strong>Family route</strong><span>Easy start</span>
      </button>
      <button class="quick-button action" data-route="settings" data-action="route">
        <strong>Access</strong><span>Comfort</span>
      </button>
    </div>
    <div class="poster-strip">
      <article class="poster orange action" data-route="history" data-action="decade-route" data-decade="1950">
        <div class="vertical-label">Aviation</div>
        <h2>Flight</h2>
        <div class="symbol symbol-plane"></div>
      </article>
      <article class="poster pink action" data-route="history" data-action="decade-route" data-decade="1930">
        <div class="vertical-label">Transit</div>
        <h2>City</h2>
        <div class="symbol symbol-bike"></div>
      </article>
    </div>
    <div class="grid-list">
      ${featureCards.map(item => `
        <article class="card action" data-route="${item.route}" data-action="${item.search ? "search-route" : "decade-route"}" ${item.search ? `data-search="${item.search}"` : `data-decade="${item.decade}"`}>
          <div>
            <span class="badge">${item.tag}</span>
            <h3>${item.title}</h3>
            <p>${item.copy}</p>
          </div>
          <div class="mini-visual"><div class="symbol ${item.icon}"></div></div>
        </article>
      `).join("")}
    </div>
    <section class="visit-panel">
      <div>
        <span class="badge">Good to know</span>
        <h3>Plan a relaxed visit</h3>
        <p>Start with Flight, save one event, then use Search when someone asks, “what is that?”</p>
      </div>
      <button class="ghost-button action" data-route="events" data-action="route">See schedule</button>
    </section>
  `;
}

function renderEvents() {
  const savedCount = state.savedEvents.length;
  return shell("Events", "Live machines", state.settings.simple ? "Choose an event, save it, or reserve a ticket." : "A scrollable exhibition schedule with active ticket states and compact timeline rhythm.", `
    <section class="visit-panel compact">
      <div>
        <span class="badge">Your visit</span>
        <h3>${savedCount ? `${savedCount} saved ${savedCount === 1 ? "event" : "events"}` : "No saved events yet"}</h3>
        <p>${savedCount ? "Saved events stay on this device for your visit." : "Tap the plus button to save events for later."}</p>
      </div>
      <button class="ghost-button action" data-action="clear-plan">${savedCount ? "Clear plan" : "Keep browsing"}</button>
    </section>
    <div class="timeline">
      ${events.map(event => `
        <article class="event-card action" data-action="open-ticket" data-title="${event.title}" data-copy="${event.copy}">
          <div class="date-chip"><span>${event.date}</span></div>
          <div>
            <span class="badge">${event.tag}</span>
            <h3>${event.title}</h3>
            <p>${event.copy}</p>
            <div class="buy-row">
              <button class="primary-button action" data-action="open-ticket" data-title="${event.title}" data-copy="${event.copy}">Ticket</button>
              <button class="save-button action ${state.savedEvents.includes(event.id) ? "saved" : ""}" data-action="save-event" data-id="${event.id}" data-title="${event.title}" aria-label="Save event">${state.savedEvents.includes(event.id) ? "Saved" : "Save"}</button>
            </div>
          </div>
        </article>
      `).join("")}
    </div>
  `);
}

function renderHistory() {
  const decade = decades[state.selectedDecade];
  return shell("History", "Machine time", state.settings.simple ? "Pick a year to see what changed." : "Swipe decades and inspect technology through a blueprint-inspired museum surface.", `
    <div class="decade-rail">
      ${Object.keys(decades).map(year => `
        <button class="tech-button action ${year === state.selectedDecade ? "active" : ""}" data-action="decade" data-decade="${year}">
          <span class="pixel-font">${year}</span>
        </button>
      `).join("")}
    </div>
    <section class="blueprint">
      <div class="vertical-label">${state.selectedDecade}</div>
      <div class="symbol symbol-${decade.shape}"></div>
      <div class="blueprint-copy">
        <span class="badge">${state.selectedDecade}</span>
        <h2>${decade.title}</h2>
        <p class="intro">${decade.copy}</p>
        <button class="ghost-button light action" data-route="search" data-action="search-route" data-search="${decade.search}">Find objects</button>
      </div>
    </section>
  `);
}

function renderSearch() {
  const query = state.search.toLowerCase();
  const results = archive.filter(item => `${item.title} ${item.type} ${item.year}`.toLowerCase().includes(query));
  const safeSearch = html(state.search);
  return shell("Archive", "Find signal", state.settings.simple ? "Search by object, topic, or year." : "Live filtering with a pixel cursor and clean archive rows.", `
    <div class="search-panel">
      <input id="searchInput" type="search" value="${safeSearch}" placeholder="Search archive" autocomplete="off" />
      <button class="icon-button action" data-action="clear-search" aria-label="Clear search"><span class="button-mark mark-x"></span></button>
    </div>
    <p class="intro pixel-font">query:<span class="cursor"></span> ${safeSearch || "all records"}</p>
    <div class="search-chips">
      ${["aviation", "computing", "energy", "signals"].map(term => `
        <button class="chip action" data-action="search-route" data-route="search" data-search="${term}">${term}</button>
      `).join("")}
    </div>
    <div class="grid-list" id="results">
      ${results.length ? results.map(item => `
        <article class="archive-row action" data-action="open-detail" data-title="${item.title}" data-copy="${item.type} object from ${item.year}.">
          <div class="archive-icon"></div>
          <div>
            <span class="badge">${item.year}</span>
            <h3>${item.title}</h3>
            <p>${item.type}</p>
          </div>
        </article>
      `).join("") : `
        <div class="empty-state">
          <div>
            <h3>No archive signal</h3>
            <p>Try aircraft, computing, energy, signals, or a year.</p>
          </div>
        </div>
      `}
    </div>
  `);
}

function renderSettings() {
  const s = state.settings;
  return shell("Settings", "Control panel", "Make the app easier to read, calmer to use, and comfortable for different visitors.", `
    <div class="controls">
      ${control("Simple labels", "Use clearer wording across the app.", "simple", s.simple)}
      ${control("Dark mode", "Switch between paper and charcoal surfaces.", "dark", s.dark)}
      ${control("Animations", "Turn movement on or off.", "motion", s.motion)}
      ${control("High contrast", "Increase surface contrast for signage-like clarity.", "contrast", s.contrast)}
      <label class="control">
        <span><strong>Text size</strong><small>Make labels easier to read.</small></span>
        <input class="range" data-setting="textSize" type="range" min="1" max="1.22" step="0.02" value="${Math.max(1, s.textSize)}" aria-label="Text size" />
      </label>
      <label class="control">
        <span><strong>Language</strong><small>Saved locally for return visits.</small></span>
        <select data-setting="language">
          <option value="da" ${s.language === "da" ? "selected" : ""}>Dansk</option>
          <option value="en" ${s.language === "en" ? "selected" : ""}>English</option>
          <option value="de" ${s.language === "de" ? "selected" : ""}>Deutsch</option>
        </select>
      </label>
    </div>
  `);
}

function control(title, copy, key, active) {
  return `
    <div class="control">
      <span><strong>${title}</strong><small>${copy}</small></span>
      <button class="switch action ${active ? "on" : ""}" data-action="setting-toggle" data-setting="${key}" aria-label="${title}" aria-pressed="${active}">
        <span></span>
      </button>
    </div>
  `;
}

function render() {
  const routes = {
    home: renderHome,
    events: renderEvents,
    history: renderHistory,
    search: renderSearch,
    settings: renderSettings
  };
  screen.innerHTML = routes[state.route]();
  bindInputs();
}

function bindInputs() {
  const input = document.querySelector("#searchInput");
  if (input) {
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
    input.addEventListener("input", event => {
      state.search = event.target.value;
      render();
    });
  }

  document.querySelectorAll("[data-setting]").forEach(element => {
    if (element.matches("input[type='range']")) {
      element.addEventListener("input", event => {
        state.settings.textSize = Number(event.target.value);
        persistSettings();
        toast("Text scale saved");
      });
    }
    if (element.matches("select")) {
      element.addEventListener("change", event => {
        state.settings.language = event.target.value;
        persistSettings();
        toast("Language saved");
      });
    }
  });
}

function toast(message) {
  let box = document.querySelector(".toast");
  if (!box) {
    box = document.createElement("div");
    box.className = "toast";
    app.appendChild(box);
  }
  box.textContent = message;
  box.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => box.classList.remove("show"), 1600);
}

function openModal(title, copy, actionText = "Close", buttonAction = "close-modal") {
  let modal = document.querySelector(".modal");
  if (!modal) {
    modal = document.createElement("div");
    modal.className = "modal";
    app.appendChild(modal);
  }
  modal.innerHTML = `
    <div class="modal-card" role="dialog" aria-modal="true" aria-label="${html(title)}">
      <button class="sheet-close action" data-action="close-modal" aria-label="Close">Close</button>
      <span class="badge">Selected</span>
      <h2>${title}</h2>
      <p class="intro">${copy}</p>
      <button class="primary-button action" data-action="${buttonAction}" data-title="${title}">${actionText}</button>
    </div>
  `;
  modal.classList.add("show");
}

document.addEventListener("click", event => {
  const target = event.target.closest(".action");
  if (!target) return;

  const { route, action, title, copy, decade, setting, search, toast: toastMessage } = target.dataset;
  if (action === "back") {
    if (state.route === "home") return;
    if (state.routeStack.length > 1) state.routeStack.pop();
    const previousRoute = state.routeStack[state.routeStack.length - 1] || "home";
    setRoute(previousRoute, false);
    history.replaceState({ route: previousRoute }, "", `#${previousRoute}`);
    return;
  }
  if (action === "home") {
    setRoute("home");
    return;
  }
  if (action === "route") {
    setRoute(route);
    if (toastMessage) toast(toastMessage);
    return;
  }
  if (action === "search-route") {
    state.search = search || "";
    setRoute(route || "search");
    return;
  }
  if (action === "decade-route") {
    state.selectedDecade = decade || state.selectedDecade;
    setRoute(route || "history");
    return;
  }
  if (route) {
    setRoute(route);
    return;
  }
  if (action === "open-detail") {
    openModal(title, copy, "Return to app");
    return;
  }
  if (action === "open-ticket") {
    openModal(title, copy, "Reserve ticket", "buy-ticket");
    return;
  }
  if (action === "buy-ticket") {
    toast(`Ticket held for ${title}`);
    target.closest(".modal")?.classList.remove("show");
    return;
  }
  if (action === "save-event") {
    const id = target.dataset.id || title;
    if (state.savedEvents.includes(id)) {
      state.savedEvents = state.savedEvents.filter(eventId => eventId !== id);
      toast(`${title} removed`);
    } else {
      state.savedEvents = [...state.savedEvents, id];
      toast(`${title} saved`);
    }
    persistPlan();
    render();
    return;
  }
  if (action === "clear-plan") {
    state.savedEvents = [];
    persistPlan();
    render();
    toast("Visit plan cleared");
    return;
  }
  if (action === "decade") {
    state.selectedDecade = decade;
    render();
    return;
  }
  if (action === "clear-search") {
    state.search = "";
    render();
    toast("Archive reset");
    return;
  }
  if (action === "setting-toggle") {
    state.settings[setting] = !state.settings[setting];
    persistSettings();
    render();
    toast(`${setting.replace(/^\w/, char => char.toUpperCase())} saved`);
    return;
  }
  if (action === "close-modal") {
    target.closest(".modal").classList.remove("show");
  }
});

window.addEventListener("popstate", event => {
  const route = routes.includes(event.state?.route) ? event.state.route : routes.includes(location.hash.replace("#", "")) ? location.hash.replace("#", "") : "home";
  state.routeStack = state.routeStack.includes(route) ? state.routeStack.slice(0, state.routeStack.indexOf(route) + 1) : ["home", route];
  setRoute(route, false);
});

persistSettings();
updateChrome();
const initialHash = location.hash.replace("#", "");
const initialRoute = routes.includes(initialHash) ? initialHash : "home";
state.routeStack = initialRoute === "home" ? ["home"] : ["home", initialRoute];
history.replaceState({ route: initialRoute }, "", `#${initialRoute}`);
setRoute(initialRoute, false);
