(() => {
  const root = document;
  const currentPage = document.body.dataset.page || "home";
  const languageKey = "fangdaguo-homepage-language";
  const dataFiles = {
    "data/profile.json": "profile",
    "data/research.json": "research",
    "data/cv.json": "cv",
    "data/people.json": "people",
    "data/publications.json": "publications",
    "data/publications-dblp.json": "publicationsDblp",
    "data/repositories.json": "repositories",
    "data/news.json": "news",
    "data/news-auto.json": "newsAuto",
    "data/update-meta.json": "updateMeta"
  };
  const embeddedData = window.FG_DATA || {};
  let language = "en";
  try { language = localStorage.getItem(languageKey) || "en"; } catch (_) {}
  let publicationsData = [];
  let publicationFilter = "all";

  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[char]));
  const tr = (value) => {
    if (value && typeof value === "object") return value[language] ?? value.en ?? value.zh ?? "";
    return value ?? "";
  };
  const shortDate = (value) => String(value || "").replace(/-/g, ".");
  const readJSON = async (path, fallback = []) => embeddedData[dataFiles[path]] ?? fallback;

  function renderChrome() {
    const navItems = [
      ["home", "index.html", "Home", "首页"],
      ["research", "research.html", "Research", "研究"],
      ["publications", "publications.html", "Publications", "论文"],
      ["repositories", "repositories.html", "Repositories", "仓库"],
      ["cv", "cv.html", "CV", "履历"],
      ["people", "people.html", "People", "团队"],
      ["news", "news.html", "News", "动态"]
    ];
    const nav = navItems.map(([key, href, en, zh]) => `<a href="${href}" class="${currentPage === key ? "active" : ""}"${currentPage === key ? ' aria-current="page"' : ""} data-en="${esc(en)}" data-zh="${esc(zh)}">${language === "en" ? en : zh}</a>`).join("");
    const header = document.getElementById("site-header");
    if (header) header.innerHTML = `<header class="site-top"><div class="container site-nav"><a class="brand" href="index.html"><span class="brand-icon">FG</span><span class="brand-name">Fangda Guo</span></a><nav class="primary-nav" aria-label="Main navigation">${nav}</nav><div class="nav-tools"><a class="nav-contact" href="mailto:guofangda@sia.cn">CONTACT ↗</a><button class="lang-toggle" type="button" id="language-toggle" aria-label="${language === "en" ? "Switch to Chinese" : "Switch to English"}">${language === "en" ? "中文" : "EN"}</button></div></div></header>`;
    const footer = document.getElementById("site-footer");
    if (footer) footer.innerHTML = `<footer class="site-footer"><div class="container footer-main"><div><h2>Fangda Guo</h2><p>${language === "en" ? "Professor at the Shenyang Institute of Automation, Chinese Academy of Sciences. Researching graph intelligence and underwater embodied systems." : "中国科学院沈阳自动化研究所研究员，研究图智能与水下具身系统。"}</p><p>${language === "en" ? "Email: guofangda@sia.cn" : "邮箱：guofangda@sia.cn"}</p></div><div class="footer-links"><a href="mailto:guofangda@sia.cn">EMAIL ↗</a><a href="https://github.com/FangdaGuo" target="_blank" rel="noreferrer">GITHUB ↗</a><a href="https://dblp.org/pid/154/6298" target="_blank" rel="noreferrer">DBLP ↗</a><a href="https://orcid.org/0000-0003-2401-6499" target="_blank" rel="noreferrer">ORCID ↗</a><a href="https://www.scopus.com/authid/detail.uri?authorId=56427426700" target="_blank" rel="noreferrer">SCOPUS ↗</a><a href="https://www.researchgate.net/profile/Fangda_Guo" target="_blank" rel="noreferrer">RESEARCHGATE ↗</a></div></div><div class="container footer-meta"><span>© ${new Date().getFullYear()} Fangda Guo</span><span>${language === "en" ? "Shenyang Institute of Automation · Chinese Academy of Sciences" : "中国科学院沈阳自动化研究所"}</span></div></footer>`;
    if (footer && currentPage === "home") {
      const counter = document.createElement("div");
      counter.className = "container footer-counter";
      counter.innerHTML = `<div class="footer-counter-copy"><strong>${language === "en" ? "Visitor statistics" : "访客统计"}</strong><p>${language === "en" ? "Live page views and visitor countries. Open the full report for recent-month activity." : "实时显示访问量与访客国家；完整统计页提供最近一个月的访问情况。"}</p><a href="https://info.flagcounter.com/X0zG" target="_blank" rel="noreferrer">${language === "en" ? "OPEN FULL STATISTICS ↗" : "查看完整统计 ↗"}</a></div><a class="flag-counter-link" href="https://info.flagcounter.com/X0zG" target="_blank" rel="noreferrer" aria-label="${language === "en" ? "Open Flag Counter visitor statistics" : "打开 Flag Counter 访客统计"}"><img src="https://s05.flagcounter.com/map/X0zG/size_m/txt_000000/border_CCCCCC/pageviews_1/viewers_0/flags_1/" alt="${language === "en" ? "Flag Counter visitor map, page views, and country count" : "Flag Counter 访客国家地图、访问量与国家数"}" loading="lazy"></a></div>`;
      footer.querySelector(".footer-meta")?.before(counter);
    }
    document.documentElement.lang = language;
    document.querySelectorAll("[data-en][data-zh]").forEach((element) => { element.textContent = element.dataset[language]; });
    document.querySelectorAll("[data-placeholder-en][data-placeholder-zh]").forEach((element) => { element.placeholder = element.dataset[`placeholder${language === "en" ? "En" : "Zh"}`]; });
    document.getElementById("language-toggle")?.addEventListener("click", () => {
      language = language === "en" ? "zh" : "en";
      try { localStorage.setItem(languageKey, language); } catch (_) {}
      renderChrome();
      renderPage();
    });
  }

  function renderNewsRows(target, entries, limit = Infinity, variant = "page") {
    if (!target) return;
    const list = entries.slice(0, limit);
    if (!list.length) { target.innerHTML = `<div class="empty-state">${language === "en" ? "No updates are available yet." : "暂无动态。"}</div>`; return; }
    if (variant === "home") {
      target.innerHTML = list.map((item) => `<article class="home-news-item"><span class="home-news-date">${esc(shortDate(item.date))}</span><div class="home-news-main"><strong>${esc(tr(item.title))}${item.automatic ? '<span class="auto-badge">AUTO</span>' : ""}</strong><span>${esc(tr(item.summary))}</span></div><a href="${esc(item.url || "#")}" target="_blank" rel="noreferrer">${language === "en" ? "DETAILS ↗" : "详情 ↗"}</a></article>`).join("");
      return;
    }
    target.innerHTML = list.map((item) => {
      const actions = [];
      if (item.url) actions.push(`<a href="${esc(item.url)}" target="_blank" rel="noreferrer">${language === "en" ? "SOURCE ↗" : "来源 ↗"}</a>`);
      if (item.paper) actions.push(`<a href="${esc(item.paper)}" target="_blank" rel="noreferrer">${language === "en" ? "PAPER ↗" : "论文 ↗"}</a>`);
      if (item.code) actions.push(`<a href="${esc(item.code)}" target="_blank" rel="noreferrer">${language === "en" ? "CODE ↗" : "代码 ↗"}</a>`);
      return `<article class="news-page-item"><time class="news-page-date">${esc(shortDate(item.date))}<br>${esc(item.type || (item.automatic ? "DBLP / GitHub" : "Research"))}</time><div class="news-page-content"><h2>${esc(tr(item.title))}${item.automatic ? '<span class="auto-badge">AUTO</span>' : ""}</h2><p>${esc(tr(item.summary))}</p><div class="news-page-actions">${actions.join("")}</div></div></article>`;
    }).join("");
  }

  async function renderHome() {
    const [manual, automatic] = await Promise.all([readJSON("data/news.json"), readJSON("data/news-auto.json")]);
    const items = [...manual, ...automatic].sort((a,b) => String(b.date).localeCompare(String(a.date)));
    renderNewsRows(document.getElementById("home-news"), items, 4, "home");
  }

  function publicationCategoryName(category) {
    const labels = {
      "International Journal": language === "en" ? "Journal" : "国际期刊",
      "International Conference": language === "en" ? "Conference" : "国际会议",
      "Chinese Journal": language === "en" ? "Chinese journal" : "中文期刊",
      "Journal": language === "en" ? "Journal" : "期刊",
      "Conference": language === "en" ? "Conference" : "会议"
    };
    return labels[category] || category || (language === "en" ? "Publication" : "论文");
  }
  function publicationYear(item) {
    if (item.year) return Number(item.year);
    const match = `${item.venue || ""} ${item.title || ""}`.match(/(?:19|20)\d{2}/g);
    return match ? Math.max(...match.map(Number)) : 0;
  }
  function publicationStatus(venue) {
    const value = String(venue || "").toLowerCase();
    if (value.includes("under review")) return language === "en" ? "Under review" : "审稿中";
    if (value.includes("accepted")) return language === "en" ? "Accepted" : "已录用";
    if (value.includes("arxiv")) return language === "en" ? "Preprint" : "预印本";
    return "";
  }
  function normalizePublication(item) {
    const category = item.category || (item.type === "article" ? "International Journal" : "International Conference");
    return {...item, category, year: publicationYear(item), authors: Array.isArray(item.authors) ? item.authors.join(", ") : (item.authors || "")};
  }
  function mergePublications(oldItems, newItems) {
    const merged = [...oldItems.map(normalizePublication)];
    const known = new Set(merged.map((item) => String(item.title).toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]+/g," ").trim()));
    for (const raw of newItems) {
      const item = normalizePublication(raw);
      const key = String(item.title).toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]+/g," ").trim();
      if (!known.has(key)) { merged.push(item); known.add(key); }
    }
    return merged.sort((a,b) => Number(b.year || 0) - Number(a.year || 0));
  }
  function renderPublications() {
    const rootEl = document.getElementById("publications-root");
    if (!rootEl) return;
    const query = (document.getElementById("publication-search")?.value || "").trim().toLowerCase();
    const filtered = publicationsData.filter((item) => {
      const categoryMatches = publicationFilter === "all" || item.category === publicationFilter;
      const text = `${item.title} ${item.authors} ${item.venue} ${item.category}`.toLowerCase();
      return categoryMatches && (!query || text.includes(query));
    });
    const countEl = document.getElementById("publication-count");
    if (countEl) countEl.textContent = language === "en" ? `${filtered.length} records · accepted and under-review work is identified in its status label` : `${filtered.length} 条记录 · 已录用与审稿中成果按来源信息标注`;
    if (!filtered.length) { rootEl.innerHTML = `<div class="empty-state">${language === "en" ? "No publications match this search." : "没有符合搜索条件的论文。"}</div>`; return; }
    rootEl.innerHTML = filtered.map((item) => {
      const status = publicationStatus(item.venue);
      const links = (item.links || []).map((link) => {
        const label = String(link.label || "").toLowerCase();
        let short = "PAPER";
        if (label.includes("code")) short = "CODE";
        else if (label.includes("project")) short = "PROJECT";
        else if (label.includes("pdf") || String(link.url).toLowerCase().endsWith(".pdf")) short = "PDF";
        else if (label.includes("doi") || String(link.url).includes("doi.org")) short = "DOI";
        return `<a href="${esc(link.url)}" target="_blank" rel="noreferrer">${short} ↗</a>`;
      });
      if (item.url && !links.some((x) => x.includes(esc(item.url)))) links.unshift(`<a href="${esc(item.url)}" target="_blank" rel="noreferrer">DBLP ↗</a>`);
      return `<article class="publication-item"><div class="publication-meta"><span>${esc(item.year || "—")}</span><span class="publication-category">${esc(publicationCategoryName(item.category))}</span>${status ? `<span class="status-tag">${esc(status)}</span>` : ""}</div><div class="publication-body"><h2>${esc(item.title)}</h2><p class="publication-authors">${esc(item.authors || "")}</p><p class="publication-venue">${esc(item.venue || "")}</p></div><div class="publication-links">${links.join("")}</div></article>`;
    }).join("");
  }
  async function renderPublicationsPage() {
    const [legacy, dblp] = await Promise.all([readJSON("data/publications.json"), readJSON("data/publications-dblp.json")]);
    publicationsData = mergePublications(legacy, dblp);
    renderPublications();
    const search = document.getElementById("publication-search");
    if (search) search.oninput = renderPublications;
    document.querySelectorAll("[data-filter]").forEach((button) => button.onclick = () => {
      publicationFilter = button.dataset.filter;
      document.querySelectorAll("[data-filter]").forEach((other) => other.classList.toggle("active", other === button));
      renderPublications();
    });
  }

  async function renderRepositories() {
    const all = await readJSON("data/repositories.json");
    const rootEl = document.getElementById("repositories-root");
    const countEl = document.getElementById("repo-count");
    if (!rootEl) return;
    const draw = () => {
      const query = (document.getElementById("repo-search")?.value || "").trim().toLowerCase();
      const list = all.filter((repo) => `${repo.name} ${tr(repo.title)} ${tr(repo.description)} ${(repo.topics || []).join(" ")}`.toLowerCase().includes(query));
      if (countEl) countEl.textContent = language === "en" ? `${list.length} public repositories` : `${list.length} 个公开仓库`;
      rootEl.innerHTML = list.length ? list.map((repo) => `<article class="repo-card"><div class="repo-topline"><span>${esc(repo.language || "RESEARCH REPOSITORY")}</span><span>${repo.stars != null ? `★ ${esc(repo.stars)}` : "PUBLIC"}</span></div><h2>${esc(repo.name)}</h2><p>${esc(tr(repo.description || repo.title))}</p><div class="repo-topics">${(repo.topics || []).slice(0,4).map((tag) => `<span>${esc(tag)}</span>`).join("")}</div><a class="repo-link" href="${esc(repo.url)}" target="_blank" rel="noreferrer"><span>${esc(tr(repo.title))}</span><b>↗</b></a></article>`).join("") : `<div class="empty-state">${language === "en" ? "No repositories match this search." : "没有符合搜索条件的仓库。"}</div>`;
    };
    draw();
    const search = document.getElementById("repo-search");
    if (search) search.oninput = draw;
  }

  const bilingualText = (value) => esc(tr(value));
  async function renderResearch() {
    const [data, cv] = await Promise.all([readJSON("data/research.json", {}), readJSON("data/cv.json", {})]);
    const el = document.getElementById("research-root");
    if (!el) return;
    const metrics = (data.metrics || []).map((item) => `<div class="metric-card"><strong>${esc(item.value)}</strong><span>${bilingualText(item.label)}</span></div>`).join("");
    const tracks = (data.tracks || []).map((track) => {
      const cards = (track.contributions || []).map((item) => `<article class="contribution-card"><h3>${bilingualText(item.title)}</h3><p>${bilingualText(item.text)}</p>${item.result ? `<p class="result">${bilingualText(item.result)}</p>` : ""}</article>`).join("");
      const keywords = (track.keywords || []).map((tag) => `<span>${esc(tag)}</span>`).join("");
      let roadmap = "";
      if (track.roadmap) roadmap = `<div class="roadmap"><article class="roadmap-card"><strong>${language === "en" ? "Near term" : "近期"}</strong><p>${bilingualText(track.roadmap.near)}</p></article><article class="roadmap-card"><strong>${language === "en" ? "Long term" : "中长期"}</strong><p>${bilingualText(track.roadmap.long)}</p></article></div>`;
      const projects = track.id === "complex-networks" ? `<div class="research-projects"><h3>${language === "en" ? "Selected funded projects" : "代表性项目"}</h3><ul>${(data.selectedProjects || []).map((project) => `<li>${bilingualText(project.title)} · ${esc(project.period)} · ${bilingualText(project.role)}</li>`).join("")}</ul></div>` : "";
      return `<section class="research-track" id="${esc(track.id)}"><header class="track-header"><span class="track-index">${esc(track.number)} / TRACK</span><div><h2>${bilingualText(track.title)}</h2><p>${bilingualText(track.summary)}</p>${track.question ? `<p class="track-question">${bilingualText(track.question)}</p>` : ""}</div></header><div class="contribution-grid">${cards}</div><div class="keyword-row">${keywords}</div>${roadmap}${projects}</section>`;
    }).join("");
    el.innerHTML = `<div class="metric-row">${metrics}</div>${tracks}<p class="source-note">${bilingualText(data.snapshot)}</p>`;
  }

  async function renderCV() {
    const [data, research] = await Promise.all([readJSON("data/cv.json", {}), readJSON("data/research.json", {})]);
    const el = document.getElementById("cv-root");
    if (!el) return;
    const title = (en, zh) => language === "en" ? en : zh;
    const timeline = (items, kind) => (items || []).map((item) => {
      const mentors = (item.mentors || []).map((mentor) => `<p class="cv-detail">${title("Supervisor", "导师")}: ${mentor.url ? `<a href="${esc(mentor.url)}" target="_blank" rel="noreferrer">${esc(mentor.name)}</a>` : esc(mentor.name)}</p>`).join("");
      return `<article class="cv-item"><div class="cv-period">${esc(item.period)}</div><div><h3>${esc(tr(item.title || item.degree))}</h3><div class="cv-place">${esc(tr(item.organization))}${item.unit ? ` · ${esc(tr(item.unit))}` : ""}</div>${mentors}${item.detail ? `<p class="cv-detail">${esc(tr(item.detail))}</p>` : ""}</div></article>`;
    }).join("");
    const metrics = (research.metrics || []).map((item) => `<div class="metric-card"><strong>${esc(item.value)}</strong><span>${bilingualText(item.label)}</span></div>`).join("");
    const projects = (data.projects || []).map((item) => `<tr><td>${esc(tr(item.title || item.name))}</td><td>${esc(tr(item.program))}</td><td>${esc(item.period)}</td><td>${esc(language === "en" ? (item.amountEn || item.amount) : item.amount)}</td><td>${esc(tr(item.role))}</td></tr>`).join("");
    const honors = (data.honors || []).map((item) => `<li>${esc(tr(item))}</li>`).join("");
    const service = (data.service || []).map((item) => `<div class="cv-service"><strong>${esc(tr(item.label))}</strong><span>${esc(tr(item.detail))}</span></div>`).join("");
    const patents = (data.patents || []).map((item) => `<div class="cv-patent"><strong>${esc(tr(item.title || item.name))}</strong><span>${esc(language === "en" ? (item.metaEn || item.meta) : item.meta)}</span></div>`).join("");
    const appointmentItems = (data.employment || []).filter((item) => item.unit?.en !== "Concurrent appointment" && item.unit?.en !== "Secondment");
    const concurrent = (data.employment || []).filter((item) => item.unit?.en === "Concurrent appointment" || item.unit?.en === "Secondment");
    el.innerHTML = `<section class="cv-block"><header class="cv-block-title">01 / ${title("Appointments","任职经历")}<h2>${title("Experience","工作经历")}</h2></header><div><div class="cv-items">${timeline(appointmentItems,"employment")}</div><div class="cv-concurrent">${concurrent.map((item) => `<div><strong>${esc(item.period)} · ${esc(tr(item.title))}</strong><span>${esc(tr(item.organization))} — ${esc(tr(item.detail))}</span></div>`).join("")}</div></div></section>
      <section class="cv-block"><header class="cv-block-title">02 / ${title("Education","教育经历")}<h2>${title("Training","学习经历")}</h2></header><div class="cv-items">${timeline(data.education,"education")}</div></section>
      <section class="cv-block"><header class="cv-block-title">03 / ${title("Research","科研概览")}<h2>${title("Selected metrics","代表性指标")}</h2></header><div><div class="metric-row">${metrics}</div><p class="source-note">${bilingualText(research.snapshot)}</p></div></section>
      <section class="cv-block"><header class="cv-block-title">04 / ${title("Projects","科研项目")}<h2>${title("Selected grants","项目经历")}</h2></header><div class="cv-table-wrap"><table class="cv-project-table"><thead><tr><th>${title("Project","项目名称")}</th><th>${title("Program","项目来源")}</th><th>${title("Period","时间")}</th><th>${title("Funding","经费")}</th><th>${title("Role","角色")}</th></tr></thead><tbody>${projects}</tbody></table><p class="source-note">${bilingualText(data.snapshot)}</p></div></section>
      <section class="cv-block"><header class="cv-block-title">05 / ${title("Honors","荣誉奖励")}<h2>${title("Recognition","奖励与荣誉")}</h2></header><ul class="cv-awards">${honors}</ul></section>
      <section class="cv-block"><header class="cv-block-title">06 / ${title("Academic service","学术服务")}<h2>${title("Service & talks","学术服务与报告")}</h2></header><div>${service}</div></section>
      <section class="cv-block"><header class="cv-block-title">07 / ${title("IP","知识产权")}<h2>${title("Patents & software","专利与软件著作权")}</h2></header><div class="cv-patents">${patents}</div></section>`;
    const printButton = document.getElementById("print-cv");
    if (printButton) printButton.onclick = () => window.print();
  }

  async function renderPeople() {
    const data = await readJSON("data/people.json", {});
    const el = document.getElementById("people-root");
    if (!el) return;
    const summary = (data.summary || []).map((item) => `<div class="metric-card"><strong>${esc(item.value)}</strong><span>${bilingualText(item.label)}</span></div>`).join("");
    const groups = (data.groups || []).map((group) => `<section class="people-group"><div class="people-group-head"><h2>${bilingualText(group.title)}</h2><span>${group.people.length} ${language === "en" ? "listed" : "人"}</span></div><div class="people-grid">${group.people.map((person) => `<article class="person-card"><strong>${esc(person.name)}</strong><span>${esc(person.institution)}</span></article>`).join("")}</div></section>`).join("");
    el.innerHTML = `<p class="people-context">${bilingualText(data.context)}</p><div class="people-summary">${summary}</div>${groups}<p class="site-notice">${bilingualText(data.note)}</p>`;
  }

  async function renderNewsPage() {
    const [manual, automatic, meta] = await Promise.all([readJSON("data/news.json"), readJSON("data/news-auto.json"), readJSON("data/update-meta.json", {})]);
    const all = [...manual, ...automatic].sort((a,b) => String(b.date).localeCompare(String(a.date)));
    renderNewsRows(document.getElementById("news-root"), all, Infinity, "page");
    const last = document.getElementById("last-updated");
    if (last) last.textContent = meta.updatedAt ? `${language === "en" ? "Last check" : "最近检查"}: ${shortDate(meta.updatedAt)}` : (language === "en" ? "Initial source sync pending" : "等待首次自动检查");
  }

  async function renderPage() {
    if (currentPage === "home") await renderHome();
    else if (currentPage === "research") await renderResearch();
    else if (currentPage === "publications") await renderPublicationsPage();
    else if (currentPage === "repositories") await renderRepositories();
    else if (currentPage === "cv") await renderCV();
    else if (currentPage === "people") await renderPeople();
    else if (currentPage === "news") await renderNewsPage();
  }

  renderChrome();
  renderPage();
})();
