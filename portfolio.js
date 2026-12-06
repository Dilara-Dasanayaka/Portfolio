"use strict";

const configUrl = new URL("./portfolio.json", document.baseURI);

function element(tag, content = "", className = "") {
  const node = document.createElement(tag);
  node.textContent = content;
  if (className) node.className = className;
  return node;
}

function text(value) {
  return typeof value === "string" ? value.trim() : "";
}

function list(value) {
  return Array.isArray(value) ? value : [];
}

function webUrl(value) {
  if (!text(value)) return null;
  try {
    const url = new URL(value, configUrl);
    return ["https:", "http:"].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

function makeImage(image, className, { lazy = false } = {}) {
  const url = webUrl(image?.src);
  if (!url) return null;
  const node = element("img", "", className);
  node.alt = text(image.alt);
  node.decoding = "async";
  if (lazy) node.loading = "lazy";
  node.src = url;
  return node;
}

function renderName(name) {
  const [first, ...rest] = name.split(/\s+/);
  const heading = document.querySelector("#name");
  heading.textContent = first;
  if (rest.length) heading.append(" ", element("span", rest.join(" ")));
  document.querySelectorAll("[data-name]").forEach((node) => { node.textContent = name; });
  document.querySelector("#initial-first").textContent = Array.from(first)[0];
  document.querySelector("#initial-last").textContent = Array.from(rest.at(-1) ?? "")[0] ?? "";
  document.title = `${name} | Statistics portfolio`;
  document.querySelector('meta[name="description"]').content = `${name}’s statistics portfolio.`;
}

function renderPortrait(portrait) {
  const image = makeImage(portrait, "portrait");
  if (!image) return;
  image.fetchPriority = "high";
  const cover = document.querySelector("#cover");
  image.hidden = true;
  image.addEventListener("load", () => {
    image.hidden = false;
    cover.hidden = true;
  }, { once: true });
  image.addEventListener("error", () => image.remove(), { once: true });
  cover.after(image);
}

function makeTags(values) {
  const tags = list(values).map(text).filter(Boolean);
  if (!tags.length) return null;
  const items = element("ul", "", "tags");
  items.append(...tags.map((tag) => element("li", tag)));
  return items;
}

function makeLinks(values) {
  const items = element("ul", "", "link-list");
  for (const value of list(values)) {
    const label = text(value?.label);
    const url = webUrl(value?.url);
    if (!label || !url) continue;
    const link = element("a", label);
    link.href = url;
    const item = element("li");
    item.append(link);
    items.append(item);
  }
  return items;
}

function makeProjectDetails(project) {
  const details = element("dl", "", "project-details");
  const fields = [
    ["Question", text(project.question)],
    ["Methods", text(project.methods)],
    ["Finding", text(project.finding)],
  ];
  for (const [label, value] of fields) {
    if (!value) continue;
    const row = element("div");
    row.append(element("dt", label), element("dd", value));
    details.append(row);
  }
  return details;
}

function makeProjectMetrics(values) {
  const metrics = element("dl", "", "project-metrics");
  for (const metric of list(values)) {
    const label = text(metric?.label);
    const value = text(metric?.value);
    const context = text(metric?.context);
    if (!label || !value) continue;
    const item = element("div");
    const result = element("dd");
    result.append(element("span", value, "metric-value"));
    if (context) result.append(element("span", context, "metric-context"));
    item.append(element("dt", label), result);
    metrics.append(item);
  }
  return metrics;
}

function renderProjects(projects) {
  const items = element("ul", "", "projects");
  for (const project of list(projects)) {
    const title = text(project?.title);
    if (!title) continue;
    const item = element("li", "", "project");
    const article = element("article");
    const copy = element("div", "", "project-copy");
    const image = makeImage(project.image, "project-image", { lazy: true });
    const description = text(project.description);
    const details = makeProjectDetails(project);
    const metrics = makeProjectMetrics(project.metrics);
    const tags = makeTags(project.tags);
    const links = makeLinks(project.links);
    copy.append(element("h3", title));
    if (description) copy.append(element("p", description));
    if (details.childElementCount) copy.append(details);
    if (metrics.childElementCount) copy.append(metrics);
    if (tags) copy.append(tags);
    if (links.childElementCount) copy.append(links);
    article.append(copy);
    if (image) {
      const figure = element("figure", "", "project-figure");
      const caption = text(project.image.caption);
      figure.append(image);
      if (caption) figure.append(element("figcaption", caption));
      image.addEventListener("error", () => figure.remove(), { once: true });
      article.append(figure);
    }
    item.append(article);
    items.append(item);
  }
  if (items.childElementCount) document.querySelector("#work-content").replaceChildren(items);
}

// The illustrations are schematic and do not represent project data.
const skillIllustrations = new Map([
  ["inference", "M5 37h54M7 35c12 0 12-24 25-24s13 24 25 24M22 21v16m20-16v16M22 43h20m-20-2v4m20-4v4"],
  ["regression", "M8 8v32h49M13 35 54 13M17 29h.1m7 3h.1m6-14h.1m10 6h.1m7-13h.1m8 7h.1"],
  ["learning-models", "M32 11v9m-17 9v-9h34v9M27 7h10v5H27zM10 29h10v10H10zm34 0h10v10H44zM27 29h10v10H27zm5-9v9"],
  ["time-series", "M7 10v30h50M11 33l7-3 7-13 8 15 8-7 6-13 8 10M55 22l4-4m-4 4v-6"],
  ["visualization", "M7 10v30h51M15 39V25h8v14m8 0V14h8v25m8 0V21h8v18"],
  ["web", "M8 11h48v30H8zM8 18h48m-43-3h.1m5 0h.1m5 0h.1m4 9-6 5 6 5m10-10 6 5-6 5m-3-12-4 15"],
  ["study", "M32 14c-5-5-12-6-22-5v29c10-1 17 0 22 4 5-4 12-5 22-4V9c-10-1-17 0-22 5v28M16 18c4 0 7 1 10 3m-10 5c4 0 7 1 10 3m12-8c3-2 6-3 10-3m-10 11c3-2 6-3 10-3"],
]);

function makeSkillIllustration(icon) {
  const marks = skillIllustrations.get(icon);
  if (!marks) return null;
  const namespace = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(namespace, "svg");
  svg.setAttribute("class", "skill-icon");
  svg.setAttribute("viewBox", "0 0 64 48");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  const path = document.createElementNS(namespace, "path");
  path.setAttribute("d", marks);
  svg.append(path);
  return svg;
}

function renderSkills(groups) {
  const cards = element("ul", "", "skill-groups");
  for (const group of list(groups)) {
    const heading = text(group?.group);
    const skills = list(group?.items).map(text).filter(Boolean);
    if (!skills.length) continue;
    const card = element("li", "", "skill-group");
    if (group.kind === "learning") card.classList.add("skill-group-learning");
    const illustration = makeSkillIllustration(text(group.icon));
    const summary = text(group.summary);
    const topics = element("ul", "", "skill-topics");
    topics.append(...skills.map((skill) => element("li", skill)));
    const header = element("div", "", "skill-heading");
    const details = element("div", "", "skill-details");
    if (illustration) header.append(illustration);
    if (heading) {
      const id = `skill-group-${cards.childElementCount + 1}`;
      const title = element("h3", heading);
      title.id = `${id}-title`;
      details.id = `${id}-details`;
      const toggle = element("button", "", "skill-toggle");
      toggle.type = "button";
      toggle.setAttribute("aria-labelledby", title.id);
      toggle.setAttribute("aria-controls", details.id);
      toggle.setAttribute("aria-expanded", "false");
      toggle.addEventListener("click", () => {
        const expanded = toggle.getAttribute("aria-expanded") === "true";
        toggle.setAttribute("aria-expanded", String(!expanded));
      });
      header.append(title, toggle);
    }
    if (summary) details.append(element("p", summary));
    details.append(topics);
    card.append(header, details);
    cards.append(card);
  }
  if (cards.childElementCount) document.querySelector("#skills-content").replaceChildren(cards);
}

function renderContact(contact) {
  const items = makeLinks(contact?.links);
  const email = text(contact?.email);
  if (/^[^\s@?#]+@[^\s@?#]+\.[^\s@?#]+$/.test(email)) {
    const link = element("a", email);
    link.href = `mailto:${email}`;
    const item = element("li");
    item.append(link);
    items.prepend(item);
  }
  if (!items.childElementCount) return;
  document.querySelector("#contact-content").append(items);
  document.querySelector("#contact").hidden = false;
  document.querySelector("#contact-nav").hidden = false;
}

async function loadPortfolio() {
  try {
    const response = await fetch(configUrl, { cache: "no-cache" });
    if (!response.ok) throw new Error(`Portfolio data returned HTTP ${response.status}`);
    const data = await response.json();
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      throw new Error("Portfolio data must be a JSON object");
    }
    const name = text(data.name);
    const intro = text(data.intro);
    const about = list(data.about).map(text).filter(Boolean);
    if (name) renderName(name);
    if (intro) document.querySelector("#intro").textContent = intro;
    if (about.length) {
      document.querySelector("#about-content").replaceChildren(...about.map((paragraph) => element("p", paragraph)));
    }
    renderPortrait(data.portrait);
    renderProjects(data.projects);
    renderSkills(data.skills);
    renderContact(data.contact);
  } catch (error) {
    document.querySelector("#load-error").hidden = false;
    console.error("Could not load portfolio details.", error);
  }
}

loadPortfolio();
