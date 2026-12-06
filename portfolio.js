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

function renderSkills(groups) {
  const items = element("ul", "", "skill-groups");
  for (const group of list(groups)) {
    const heading = text(group?.group);
    const tags = makeTags(group?.items);
    if (!tags) continue;
    const item = element("li", "", "skill-group");
    if (heading) item.append(element("h3", heading));
    item.append(tags);
    items.append(item);
  }
  if (items.childElementCount) document.querySelector("#skills-content").replaceChildren(items);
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
