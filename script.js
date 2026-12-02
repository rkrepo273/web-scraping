/**
 * WebPulse AI — Web Scraping Application & AI-Powered Chatbot
 * Assignment 3 (CLO 3)
 */

const STORAGE_KEY = "webpulse_ai_settings_v1";
const THEME_STORAGE_KEY = "webpulse_theme_v1";

const STOPWORDS = new Set([
  "the", "and", "for", "that", "this", "with", "from", "your", "have", "are",
  "was", "were", "will", "would", "could", "should", "about", "into", "their",
  "they", "them", "then", "than", "what", "when", "where", "which", "while",
  "there", "here", "been", "being", "also", "more", "most", "some", "such",
  "only", "over", "very", "just", "like", "make", "made", "each", "other",
  "through", "between", "after", "before", "under", "above", "does", "didn",
  "can", "not", "but", "all", "any", "how", "who", "why", "you", "our", "out"
]);

const SAMPLE_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <title>TechPulse Daily — Modern Web & AI Trends</title>
  <meta name="description" content="Curated news and tutorials on JavaScript web scraping, front-end architecture, and applied artificial intelligence." />
</head>
<body>
  <header>
    <h1>Modern Web Scraping &amp; AI Integration</h1>
    <nav>
      <a href="https://developer.mozilla.org/en-US/docs/Web/API/DOMParser">MDN DOMParser Docs</a>
      <a href="https://ai.google.dev/">Google Gemini AI</a>
      <a href="https://nodejs.org/">Node.js Official Site</a>
    </nav>
  </header>
  <main>
    <h2>Why Combine Web Scraping with AI?</h2>
    <p>Web scraping transforms unstructured HTML pages into structured datasets such as headings, links, tables, and key paragraphs.</p>
    <p>When paired with an AI chatbot, users can ask natural-language questions directly against the extracted content instead of manually reading long pages.</p>
    <h2>Core JavaScript Technologies</h2>
    <p>Browser-based scraping uses Fetch API and DOMParser to convert raw HTML strings into queryable DOM trees.</p>
    <p>For production pipelines, developers combine server-side fetchers, rate limiting, and clean JSON export workflows.</p>
    <h3>Key Best Practices</h3>
    <p>Always respect robots.txt, sanitize extracted strings before rendering, and cache responses to avoid unnecessary traffic.</p>
    <img src="https://picsum.photos/seed/webpulse1/400/240" alt="Web scraping data pipeline illustration" />
    <img src="https://picsum.photos/seed/webpulse2/400/240" alt="AI chatbot interface preview" />
  </main>
</body>
</html>`;

const state = {
  scrapedData: null,
  activeTab: "overview",
  chatHistory: [],
  settings: loadSettings()
};

// DOM Elements
const els = {
  scrapeForm: document.getElementById("scrape-form"),
  urlInput: document.getElementById("url-input"),
  scrapeBtn: document.getElementById("scrape-btn"),
  scrapeStatus: document.getElementById("scrape-status"),
  metricsGrid: document.getElementById("metrics-grid"),
  metricHeadings: document.getElementById("metric-headings"),
  metricParagraphs: document.getElementById("metric-paragraphs"),
  metricLinks: document.getElementById("metric-links"),
  metricImages: document.getElementById("metric-images"),
  metricWords: document.getElementById("metric-words"),
  emptyState: document.getElementById("empty-state"),
  tabOverview: document.getElementById("tab-overview"),
  tabContent: document.getElementById("tab-content"),
  tabLinks: document.getElementById("tab-links"),
  tabImages: document.getElementById("tab-images"),
  tabJson: document.getElementById("tab-json"),
  linksTableContainer: document.getElementById("links-table-container"),
  linkSearchInput: document.getElementById("link-search-input"),
  jsonPreview: document.getElementById("json-preview"),
  exportJsonBtn: document.getElementById("export-json-btn"),
  exportCsvBtn: document.getElementById("export-csv-btn"),
  toggleRawHtmlBtn: document.getElementById("toggle-raw-html-btn"),
  rawHtmlBox: document.getElementById("raw-html-box"),
  rawHtmlInput: document.getElementById("raw-html-input"),
  parseRawHtmlBtn: document.getElementById("parse-raw-html-btn"),
  loadSampleHtmlBtn: document.getElementById("load-sample-html-btn"),
  chatMessages: document.getElementById("chat-messages"),
  chatForm: document.getElementById("chat-form"),
  chatInput: document.getElementById("chat-input"),
  sendChatBtn: document.getElementById("send-chat-btn"),
  clearChatBtn: document.getElementById("clear-chat-btn"),
  useContextCheckbox: document.getElementById("use-context-checkbox"),
  contextPill: document.getElementById("context-pill"),
  aiStatusBadge: document.getElementById("ai-status-badge"),
  themeToggleBtn: document.getElementById("theme-toggle-btn"),
  openSettingsBtn: document.getElementById("open-settings-btn"),
  closeSettingsBtn: document.getElementById("close-settings-btn"),
  modalBackdrop: document.getElementById("modal-backdrop"),
  settingsModal: document.getElementById("settings-modal"),
  settingsForm: document.getElementById("settings-form"),
  aiProviderSelect: document.getElementById("ai-provider-select"),
  apiKeyInput: document.getElementById("api-key-input"),
  aiModelInput: document.getElementById("ai-model-input"),
  apiKeyField: document.getElementById("api-key-field"),
  modelField: document.getElementById("model-field"),
  clearKeyBtn: document.getElementById("clear-key-btn")
};

// ============================================================================
// Initialization & Event Listeners
// ============================================================================

function init() {
  initTheme();
  bindEvents();
  syncSettingsUI();
  addBotMessage(
    "Hello! I'm **WebPulse AI**. Scrape any website on the left, then ask me questions about the extracted data — or ask me general questions anytime.\n\n*Tip: Click **AI Settings** in the top-right to connect a Google Gemini or OpenAI API key, or use me right away in Local Smart Mode.*"
  );
}

function bindEvents() {
  els.scrapeForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    await handleScrapeUrl(els.urlInput.value.trim());
  });

  document.querySelectorAll(".preset-chip[data-url]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const url = btn.dataset.url;
      els.urlInput.value = url;
      await handleScrapeUrl(url);
    });
  });

  els.toggleRawHtmlBtn.addEventListener("click", () => {
    els.rawHtmlBox.classList.toggle("hidden");
  });

  els.parseRawHtmlBtn.addEventListener("click", () => {
    const html = els.rawHtmlInput.value.trim();
    if (!html) {
      showStatus("Please paste some HTML before parsing.", "error");
      return;
    }
    const baseUrl = safeHttpUrl(els.urlInput.value.trim()) || "https://pasted-html.local";
    processScrapedHtml(html, baseUrl, "Pasted HTML");
  });

  els.loadSampleHtmlBtn.addEventListener("click", () => {
    els.rawHtmlInput.value = SAMPLE_HTML;
    els.urlInput.value = "https://demo.webpulse.local/article";
    processScrapedHtml(SAMPLE_HTML, "https://demo.webpulse.local/article", "Built-in Demo Page");
  });

  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  els.linkSearchInput.addEventListener("input", () => {
    if (state.scrapedData) {
      renderLinksTable(state.scrapedData.links, els.linkSearchInput.value.trim());
    }
  });

  els.exportJsonBtn.addEventListener("click", exportJson);
  els.exportCsvBtn.addEventListener("click", exportLinksCsv);

  // Chatbot events
  els.chatForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    await submitChatPrompt(els.chatInput.value);
  });

  els.chatInput.addEventListener("keydown", async (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      await submitChatPrompt(els.chatInput.value);
    }
  });

  document.querySelectorAll(".prompt-chip").forEach((btn) => {
    btn.addEventListener("click", async () => {
      await submitChatPrompt(btn.dataset.prompt);
    });
  });

  els.clearChatBtn.addEventListener("click", () => {
    state.chatHistory = [];
    els.chatMessages.innerHTML = "";
    addBotMessage("Chat cleared. Ask a question about the scraped website or any general topic!");
  });

  // Settings Modal & Theme events
  els.themeToggleBtn.addEventListener("click", toggleTheme);
  els.openSettingsBtn.addEventListener("click", openSettingsModal);
  els.closeSettingsBtn.addEventListener("click", closeSettingsModal);
  els.modalBackdrop.addEventListener("click", closeSettingsModal);

  els.aiProviderSelect.addEventListener("change", () => {
    const provider = els.aiProviderSelect.value;
    if (provider === "gemini" && (!els.aiModelInput.value || els.aiModelInput.value.startsWith("gpt"))) {
      els.aiModelInput.value = "gemini-3.8-flash";
    } else if (provider === "openai" && (!els.aiModelInput.value || els.aiModelInput.value.startsWith("gemini"))) {
      els.aiModelInput.value = "gpt-4o-mini";
    }
    toggleProviderFields(provider);
  });

  els.settingsForm.addEventListener("submit", (e) => {
    e.preventDefault();
    state.settings = {
      provider: els.aiProviderSelect.value,
      apiKey: els.apiKeyInput.value.trim(),
      model: els.aiModelInput.value.trim() || "gemini-3.8-flash"
    };
    saveSettings(state.settings);
    syncSettingsUI();
    closeSettingsModal();
    addBotMessage(
      state.settings.provider !== "local" && state.settings.apiKey
        ? `Connected to **${state.settings.provider.toUpperCase()}** (\`${state.settings.model}\`). You can now ask AI-powered questions!`
        : "Switched to **Local Smart Assistant** mode."
    );
  });

  els.clearKeyBtn.addEventListener("click", () => {
    state.settings = { provider: "local", apiKey: "", model: "gemini-3.8-flash" };
    saveSettings(state.settings);
    syncSettingsUI();
    closeSettingsModal();
  });
}

// ============================================================================
// Web Scraping & HTML Parsing Engine
// ============================================================================

async function handleScrapeUrl(rawUrl) {
  const targetUrl = normalizeUrl(rawUrl);
  if (!targetUrl) {
    showStatus("Please enter a valid http:// or https:// URL.", "error");
    return;
  }

  els.urlInput.value = targetUrl;
  els.scrapeBtn.disabled = true;
  els.scrapeBtn.textContent = "Scraping...";
  showStatus(`Fetching ${targetUrl}...`, "info");

  const startTime = performance.now();

  try {
    const { html, method } = await fetchWebsiteHtml(targetUrl);
    const elapsedMs = Math.round(performance.now() - startTime);
    processScrapedHtml(html, targetUrl, `${method} (${elapsedMs} ms)`);
  } catch (err) {
    showStatus(
      `Could not fetch "${targetUrl}" automatically (${err.message}). Tip: Run the included Node server (node server.js), try a preset URL, or click "Paste HTML" to test offline.`,
      "error"
    );
  } finally {
    els.scrapeBtn.disabled = false;
    els.scrapeBtn.textContent = "Scrape Website";
  }
}

async function fetchWebsiteHtml(url) {
  const strategies = [];

  // 1. If running via the optional local Node.js server, use /api/scrape first
  if (window.location.protocol.startsWith("http")) {
    strategies.push({
      name: "Local Server Proxy",
      fn: async () => {
        const res = await fetchWithTimeout(`/api/scrape?url=${encodeURIComponent(url)}`, 12000);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (!data.html) throw new Error(data.error || "Empty response");
        return data.html;
      }
    });
  }

  // 2. Direct browser fetch (succeeds for CORS-enabled endpoints)
  strategies.push({
    name: "Direct Fetch",
    fn: async () => {
      const res = await fetchWithTimeout(url, 8000);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.text();
    }
  });

  // 3. Public CORS proxy fallbacks for standalone HTML/JS execution
  strategies.push({
    name: "AllOrigins Proxy",
    fn: async () => {
      const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`;
      const res = await fetchWithTimeout(proxyUrl, 12000);
      if (!res.ok) throw new Error(`Proxy HTTP ${res.status}`);
      const data = await res.json();
      if (!data.contents) throw new Error("Empty proxy response");
      return data.contents;
    }
  });

  strategies.push({
    name: "CorsProxy.io",
    fn: async () => {
      const proxyUrl = `https://corsproxy.io/?url=${encodeURIComponent(url)}`;
      const res = await fetchWithTimeout(proxyUrl, 12000);
      if (!res.ok) throw new Error(`Proxy HTTP ${res.status}`);
      return await res.text();
    }
  });

  let lastError = new Error("All fetch methods failed");
  for (const strategy of strategies) {
    try {
      const html = await strategy.fn();
      if (html && html.trim().length > 0) {
        return { html, method: strategy.name };
      }
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError;
}

async function fetchWithTimeout(url, timeoutMs, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(
    () => controller.abort(new Error(`Request timed out after ${Math.round(timeoutMs / 1000)}s`)),
    timeoutMs
  );
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } catch (err) {
    if (err?.name === "AbortError") {
      throw new Error(`Request timed out after ${Math.round(timeoutMs / 1000)}s — check your internet connection or try again`);
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

function processScrapedHtml(html, baseUrl, sourceLabel) {
  const parsed = parseHtmlDocument(html, baseUrl);
  state.scrapedData = parsed;
  renderScrapedData(parsed);

  showStatus(
    `Scraped "${parsed.title || baseUrl}" via ${sourceLabel} — extracted ${parsed.headings.length} headings, ${parsed.paragraphs.length} paragraphs, ${parsed.links.length} links, and ${parsed.images.length} images.`,
    "success"
  );

  els.contextPill.textContent = `Loaded: ${truncate(parsed.title || baseUrl, 28)}`;
  els.contextPill.classList.add("ready");
  els.exportJsonBtn.disabled = false;
  els.exportCsvBtn.disabled = false;
}

function parseHtmlDocument(html, baseUrl) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");

  // Remove non-visible/script elements before extracting text
  doc.querySelectorAll("script, style, noscript, svg").forEach((el) => el.remove());

  const title = cleanText(doc.querySelector("title")?.textContent) || "Untitled Page";
  const metaDescription =
    cleanText(doc.querySelector('meta[name="description"]')?.getAttribute("content")) ||
    cleanText(doc.querySelector('meta[property="og:description"]')?.getAttribute("content")) ||
    "No meta description found.";

  const headings = [];
  doc.querySelectorAll("h1, h2, h3, h4").forEach((el) => {
    const text = cleanText(el.textContent);
    if (text && text.length > 1) {
      headings.push({ tag: el.tagName, text });
    }
  });

  // Extract meaningful paragraphs and list items
  const seenParagraphs = new Set();
  const paragraphs = [];
  doc.querySelectorAll("p, article p, main li, .quote .text, blockquote").forEach((el) => {
    const text = cleanText(el.textContent);
    if (text.length >= 25 && !seenParagraphs.has(text)) {
      seenParagraphs.add(text);
      paragraphs.push(text);
    }
  });

  // Fallback if page has few <p> tags (e.g., Hacker News / catalog pages)
  if (paragraphs.length < 3) {
    doc.querySelectorAll("article, .product_pod h3, .titleline, td.title").forEach((el) => {
      const text = cleanText(el.textContent);
      if (text.length >= 12 && !seenParagraphs.has(text)) {
        seenParagraphs.add(text);
        paragraphs.push(text);
      }
    });
  }

  let baseHostname = "";
  try {
    baseHostname = new URL(baseUrl).hostname;
  } catch {
    baseHostname = "";
  }

  // Extract & resolve links
  const seenLinks = new Set();
  const links = [];
  doc.querySelectorAll("a[href]").forEach((a) => {
    const rawHref = a.getAttribute("href").trim();
    if (!rawHref || rawHref.startsWith("#") || rawHref.startsWith("javascript:")) return;

    const resolved = resolveUrl(rawHref, baseUrl);
    if (!resolved || seenLinks.has(resolved)) return;
    seenLinks.add(resolved);

    let type = "external";
    try {
      if (new URL(resolved).hostname === baseHostname) type = "internal";
    } catch {
      type = "external";
    }

    links.push({
      text: cleanText(a.textContent) || resolved,
      href: resolved,
      type
    });
  });

  // Extract & resolve images
  const seenImages = new Set();
  const images = [];
  doc.querySelectorAll("img[src]").forEach((img) => {
    const rawSrc = img.getAttribute("src").trim();
    const resolved = resolveUrl(rawSrc, baseUrl);
    if (!resolved || seenImages.has(resolved)) return;
    seenImages.add(resolved);

    images.push({
      src: resolved,
      alt: cleanText(img.getAttribute("alt")) || "No alt text"
    });
  });

  const fullText = [title, metaDescription, ...headings.map((h) => h.text), ...paragraphs].join(" ");
  const words = fullText.toLowerCase().match(/[a-z0-9]{3,}/g) || [];
  const wordCount = (cleanText(doc.body?.textContent) || fullText).split(/\s+/).filter(Boolean).length;

  const freq = {};
  words.forEach((w) => {
    if (!STOPWORDS.has(w) && !/^\d+$/.test(w)) {
      freq[w] = (freq[w] || 0) + 1;
    }
  });

  const topKeywords = Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12)
    .map(([word, count]) => ({ word, count }));

  return {
    url: baseUrl,
    scrapedAt: new Date().toISOString(),
    title,
    metaDescription,
    wordCount,
    topKeywords,
    headings: headings.slice(0, 80),
    paragraphs: paragraphs.slice(0, 100),
    links: links.slice(0, 150),
    images: images.slice(0, 60)
  };
}

// ============================================================================
// UI Rendering
// ============================================================================

function renderScrapedData(data) {
  els.emptyState.classList.add("hidden");
  els.metricsGrid.classList.remove("hidden");

  els.metricHeadings.textContent = data.headings.length;
  els.metricParagraphs.textContent = data.paragraphs.length;
  els.metricLinks.textContent = data.links.length;
  els.metricImages.textContent = data.images.length;
  els.metricWords.textContent = data.wordCount.toLocaleString();

  // Overview Tab
  const keywordsHtml = data.topKeywords.length
    ? data.topKeywords.map((k) => `<span class="keyword-tag">${escapeHtml(k.word)} (${k.count})</span>`).join("")
    : '<span class="panel-desc">No dominant keywords detected.</span>';

  const previewText = data.paragraphs.slice(0, 3).map((p) => `<p class="paragraph-item">${escapeHtml(p)}</p>`).join("");

  els.tabOverview.innerHTML = `
    <div class="data-card">
      <h4>Page Title</h4>
      <p>${escapeHtml(data.title)}</p>
    </div>
    <div class="data-card">
      <h4>Target URL</h4>
      <p><a href="${escapeHtml(data.url)}" target="_blank" rel="noopener noreferrer" style="color: var(--accent); word-break: break-all;">${escapeHtml(data.url)}</a></p>
    </div>
    <div class="data-card">
      <h4>Meta Description</h4>
      <p>${escapeHtml(data.metaDescription)}</p>
    </div>
    <div class="data-card">
      <h4>Top Extracted Keywords</h4>
      <div class="keyword-list">${keywordsHtml}</div>
    </div>
    <div class="data-card">
      <h4>Content Preview</h4>
      ${previewText || '<p class="panel-desc">No paragraph preview available.</p>'}
    </div>
  `;

  // Headings & Text Tab
  const headingsHtml = data.headings.length
    ? data.headings
        .map(
          (h) => `
        <div class="heading-item">
          <span class="heading-tag">${escapeHtml(h.tag)}</span>
          <span>${escapeHtml(h.text)}</span>
        </div>`
        )
        .join("")
    : '<p class="panel-desc">No headings found.</p>';

  const paragraphsHtml = data.paragraphs.length
    ? data.paragraphs.map((p) => `<div class="paragraph-item">${escapeHtml(p)}</div>`).join("")
    : '<p class="panel-desc">No body paragraphs extracted.</p>';

  els.tabContent.innerHTML = `
    <div class="data-card">
      <h4>Headings (${data.headings.length})</h4>
      ${headingsHtml}
    </div>
    <div class="data-card">
      <h4>Extracted Text Blocks (${data.paragraphs.length})</h4>
      ${paragraphsHtml}
    </div>
  `;

  // Links Tab
  els.linkSearchInput.value = "";
  renderLinksTable(data.links, "");

  // Images Tab
  els.tabImages.innerHTML = data.images.length
    ? `<div class="images-grid">${data.images
        .map(
          (img) => `
        <div class="image-card">
          <img src="${escapeHtml(img.src)}" alt="${escapeHtml(img.alt)}" loading="lazy" />
          <div class="image-meta">${escapeHtml(truncate(img.alt, 60))}</div>
        </div>`
        )
        .join("")}</div>`
    : '<p class="panel-desc">No images found on this page.</p>';

  // Raw JSON Tab
  els.jsonPreview.textContent = JSON.stringify(data, null, 2);

  switchTab(state.activeTab);
}

function renderLinksTable(links, query) {
  const q = query.toLowerCase();
  const filtered = q
    ? links.filter((l) => l.text.toLowerCase().includes(q) || l.href.toLowerCase().includes(q))
    : links;

  if (!filtered.length) {
    els.linksTableContainer.innerHTML = '<p class="panel-desc">No matching links found.</p>';
    return;
  }

  const rows = filtered
    .map(
      (l) => `
      <tr>
        <td>${escapeHtml(truncate(l.text, 55))}</td>
        <td><a href="${escapeHtml(l.href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(truncate(l.href, 65))}</a></td>
        <td><span class="link-badge ${l.type === "internal" ? "link-internal" : "link-external"}">${escapeHtml(l.type)}</span></td>
      </tr>`
    )
    .join("");

  els.linksTableContainer.innerHTML = `
    <table class="links-table">
      <thead>
        <tr>
          <th>Anchor Text</th>
          <th>URL</th>
          <th>Type</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;
}

function switchTab(tabName) {
  state.activeTab = tabName;
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    const active = btn.dataset.tab === tabName;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-selected", String(active));
  });

  if (!state.scrapedData) return;

  const panes = {
    overview: els.tabOverview,
    content: els.tabContent,
    links: els.tabLinks,
    images: els.tabImages,
    json: els.tabJson
  };

  Object.entries(panes).forEach(([key, pane]) => {
    pane.classList.toggle("hidden", key !== tabName);
  });
}

function showStatus(message, type) {
  els.scrapeStatus.textContent = message;
  els.scrapeStatus.className = `scrape-status ${type}`;
}

// ============================================================================
// AI-Powered Chatbot Engine
// ============================================================================

async function submitChatPrompt(rawPrompt) {
  const prompt = rawPrompt.trim();
  if (!prompt) return;

  els.chatInput.value = "";
  addUserMessage(prompt);
  state.chatHistory.push({ role: "user", text: prompt });

  const thinkingBubble = addBotMessage("Thinking...", true);
  els.sendChatBtn.disabled = true;

  try {
    const includeContext = els.useContextCheckbox.checked && Boolean(state.scrapedData);
    const reply = await generateAiResponse(prompt, includeContext);
    thinkingBubble.remove();
    addBotMessage(reply);
    state.chatHistory.push({ role: "assistant", text: reply });
  } catch (err) {
    thinkingBubble.remove();
    const fallback = generateLocalSmartReply(prompt, els.useContextCheckbox.checked ? state.scrapedData : null);
    const errMsg = err?.message || String(err);
    addBotMessage(
      `⚠️ *API request failed (${errMsg}). Falling back to Local Smart Mode:*\n\n${fallback}`
    );
    state.chatHistory.push({ role: "assistant", text: fallback });
  } finally {
    els.sendChatBtn.disabled = false;
  }
}

async function generateAiResponse(prompt, includeContext) {
  const systemPrompt = buildSystemPrompt(includeContext ? state.scrapedData : null);
  const { provider, apiKey, model } = state.settings;

  if (provider === "gemini" && apiKey) {
    return await callGeminiApi(apiKey, model || "gemini-3.8-flash", systemPrompt, state.chatHistory);
  }

  if (provider === "openai" && apiKey) {
    return await callOpenAiApi(apiKey, model || "gpt-4o-mini", systemPrompt, state.chatHistory);
  }

  // Simulate brief natural response delay in local smart mode
  await new Promise((r) => setTimeout(r, 220));
  return generateLocalSmartReply(prompt, includeContext ? state.scrapedData : null);
}

function buildSystemPrompt(data) {
  const base =
    "You are WebPulse AI, a helpful assistant integrated into a JavaScript Web Scraping Application. " +
    "You answer BOTH questions about the scraped website data AND general knowledge questions clearly and concisely.";

  if (!data) {
    return `${base} Currently no website has been scraped yet. If the user asks about a website, remind them to scrape one first, otherwise answer their general question normally.`;
  }

  const contextPayload = {
    url: data.url,
    title: data.title,
    metaDescription: data.metaDescription,
    wordCount: data.wordCount,
    topKeywords: data.topKeywords,
    headings: data.headings.slice(0, 25),
    paragraphs: data.paragraphs.slice(0, 20),
    sampleLinks: data.links.slice(0, 20),
    imageCount: data.images.length
  };

  return `${base}\n\nSCRAPED WEBSITE DATA (JSON):\n${JSON.stringify(contextPayload, null, 2)}`;
}

async function callGeminiApi(apiKey, model, systemPrompt, history) {
  const contents = history.slice(-10).map((msg) => ({
    role: msg.role === "assistant" ? "model" : "user",
    parts: [{ text: msg.text }]
  }));

  try {
    return await sendGeminiGenerateRequest(apiKey, model, systemPrompt, contents);
  } catch (primaryErr) {
    if (!isRetryableGeminiError(primaryErr)) {
      throw primaryErr;
    }

    // Wait briefly then try available alternative Gemini text models or retry once
    await new Promise((r) => setTimeout(r, 700));
    const candidates = await findFallbackGeminiModels(apiKey, model);

    let lastErr = primaryErr;
    for (const candidateModel of candidates) {
      try {
        return await sendGeminiGenerateRequest(apiKey, candidateModel, systemPrompt, contents);
      } catch (err) {
        lastErr = err;
        // Stop immediately only on auth/key errors; otherwise keep trying remaining candidates
        if (err?.status === 401 || err?.status === 403) throw err;
      }
    }
    throw lastErr;
  }
}

async function sendGeminiGenerateRequest(apiKey, model, systemPrompt, contents) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetchWithTimeout(endpoint, 60000, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: systemPrompt }] },
      contents
    })
  });

  const data = await res.json();
  if (!res.ok) {
    const err = new Error(data.error?.message || `HTTP ${res.status}`);
    err.status = res.status;
    throw err;
  }

  const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text).join("\n");
  if (!text) throw new Error("No text returned by Gemini API");
  return text;
}

function isRetryableGeminiError(err) {
  const msg = (err?.message || "").toLowerCase();
  return (
    err?.status === 503 ||
    err?.status === 429 ||
    err?.status === 404 ||
    msg.includes("high demand") ||
    msg.includes("overloaded") ||
    msg.includes("unavailable") ||
    msg.includes("no longer available")
  );
}

async function findFallbackGeminiModels(apiKey, failedModel) {
  const excludedTerms = [
    "embedding",
    "tts",
    "image",
    "audio",
    "live",
    "robotics",
    "computer-use",
    "deep-research",
    "2.0"
  ];
  const fallbacks = [];
  try {
    const res = await fetchWithTimeout(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`,
      15000
    );
    if (res.ok) {
      const data = await res.json();
      const models = (data.models || [])
        .filter((m) => (m.supportedGenerationMethods || []).includes("generateContent"))
        .map((m) => m.name.replace(/^models\//, ""))
        .filter((name) => {
          const lower = name.toLowerCase();
          return lower.startsWith("gemini-") && !excludedTerms.some((term) => lower.includes(term));
        });

      // Prefer flash/lite text models first, then other gemini text models
      const prioritized = [
        ...models.filter((n) => n !== failedModel && (n.includes("flash") || n.includes("lite"))),
        ...models.filter((n) => n !== failedModel && !n.includes("flash") && !n.includes("lite"))
      ];
      fallbacks.push(...prioritized.slice(0, 5));
    }
  } catch {
    // Ignore model-listing errors and just retry the primary model
  }
  fallbacks.push(failedModel);
  return fallbacks;
}

async function callOpenAiApi(apiKey, model, systemPrompt, history) {
  const messages = [
    { role: "system", content: systemPrompt },
    ...history.slice(-10).map((m) => ({ role: m.role, content: m.text }))
  ];

  const res = await fetchWithTimeout("https://api.openai.com/v1/chat/completions", 60000, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({ model, messages, temperature: 0.5 })
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error?.message || `HTTP ${res.status}`);
  }

  const text = data.choices?.[0]?.message?.content;
  if (!text) throw new Error("No message returned by OpenAI API");
  return text;
}

/**
 * Built-in context-aware assistant when no external API key is configured.
 * Answers questions about the scraped website as well as general questions.
 */
function generateLocalSmartReply(prompt, data) {
  const q = prompt.toLowerCase();

  // Check if user is asking about scraped data
  const asksAboutSite =
    /\b(site|website|page|scrape|scraped|this|title|summary|summarize|heading|headings|link|links|image|images|keyword|keywords|word|content|topic|topics|extracted)\b/.test(
      q
    );

  if (asksAboutSite) {
    if (!data) {
      return "No website is currently loaded. Enter a URL on the left and click **Scrape Website** (or click **Paste HTML -> Load Built-in Demo Page**), and I'll analyze it for you!";
    }

    if (/\b(summar\w*|overview|about|what is this)\b/.test(q)) {
      const topHeads = data.headings.slice(0, 4).map((h) => `- **${h.tag}**: ${h.text}`).join("\n");
      const keywords = data.topKeywords.slice(0, 6).map((k) => `\`${k.word}\``).join(", ");
      const lead = data.paragraphs[0] ? `\n\n**Lead excerpt:** ${truncate(data.paragraphs[0], 240)}` : "";
      return (
        `**Summary of "${data.title}"** (${data.url}):\n` +
        `- **Description:** ${data.metaDescription}\n` +
        `- **Stats:** ${data.wordCount.toLocaleString()} words, ${data.headings.length} headings, ${data.links.length} links, ${data.images.length} images\n` +
        `- **Top Keywords:** ${keywords || "N/A"}\n` +
        (topHeads ? `\n**Main Headings:**\n${topHeads}` : "") +
        lead
      );
    }

    if (/\b(heading|topic|topics|section|outline)\b/.test(q)) {
      if (!data.headings.length) return `No headings (\`h1\`–\`h4\`) were found on **${data.title}**.`;
      const list = data.headings.slice(0, 10).map((h) => `- **${h.tag}**: ${h.text}`).join("\n");
      return `Here are the main headings extracted from **${data.title}**:\n${list}`;
    }

    if (/\b(link|links|url|urls|href)\b/.test(q)) {
      if (!data.links.length) return `No hyperlinks were extracted from **${data.title}**.`;
      const internalCount = data.links.filter((l) => l.type === "internal").length;
      const externalCount = data.links.length - internalCount;
      const sample = data.links.slice(0, 8).map((l) => `- ${truncate(l.text, 45)} -> ${l.href}`).join("\n");
      return `Found **${data.links.length} links** (${internalCount} internal, ${externalCount} external) on **${data.title}**:\n${sample}`;
    }

    if (/\b(image|images|photo|media)\b/.test(q)) {
      if (!data.images.length) return `No images were found on **${data.title}**.`;
      const sample = data.images.slice(0, 6).map((img) => `- ${img.alt} (${img.src})`).join("\n");
      return `Found **${data.images.length} images** on **${data.title}**:\n${sample}`;
    }

    if (/\b(keyword|word|count|stat)\b/.test(q)) {
      const keywords = data.topKeywords.map((k) => `- **${k.word}** (${k.count} mentions)`).join("\n");
      return `**${data.title}** has **${data.wordCount.toLocaleString()} words**.\nTop keywords:\n${keywords || "None detected."}`;
    }
  }

  // Search scraped paragraphs for matching terms from user's question
  if (data) {
    const queryTerms = (q.match(/[a-z0-9]{3,}/g) || []).filter((t) => !STOPWORDS.has(t));
    if (queryTerms.length) {
      const scored = data.paragraphs
        .map((p) => {
          const lower = p.toLowerCase();
          const score = queryTerms.reduce((acc, t) => acc + (lower.includes(t) ? 1 : 0), 0);
          return { p, score };
        })
        .filter((item) => item.score > 0)
        .sort((a, b) => b.score - a.score);

      if (scored.length) {
        const matches = scored.slice(0, 3).map((m) => `- ${truncate(m.p, 240)}`).join("\n");
        return `From **${data.title}**, here is what relates to your question:\n${matches}`;
      }
    }
  }

  // General Knowledge Responses (Local Smart Mode)
  if (/\b(web scraping|scraper|scrape)\b/.test(q)) {
    return "**Web scraping** is the automated process of fetching web pages and parsing their HTML structure to extract useful data (such as titles, headings, links, prices, or articles). In JavaScript, this is done using `fetch()` alongside `DOMParser` in the browser or libraries like `cheerio` / `puppeteer` in Node.js.";
  }

  if (/\b(async|await|promise)\b/.test(q)) {
    return "**`async` / `await`** in JavaScript is cleaner syntax for working with Promises:\n- Marking a function `async` makes it return a Promise.\n- Using `await` pauses that function until the Promise resolves (for example `const res = await fetch(url)`), avoiding nested `.then()` chains.\n- Wrap `await` calls in `try { ... } catch (err) { ... }` to handle errors.";
  }

  if (/\b(javascript|js)\b/.test(q)) {
    return "**JavaScript** is the core programming language of the web. In this project, JavaScript handles asynchronous HTTP fetching (`fetch`), HTML DOM parsing (`DOMParser`), dynamic UI rendering, JSON/CSV exports, and AI chatbot API integration.";
  }

  if (/\b(html|dom|css|json)\b/.test(q)) {
    return "- **HTML** defines webpage structure; **CSS** controls styling and layout.\n- The **DOM (Document Object Model)** is the browser's tree representation of HTML, which `DOMParser` uses in this app to extract headings, paragraphs, links, and images.\n- **JSON** is a lightweight data format used to export the scraped data and communicate with AI APIs.";
  }

  if (/\b(api|rest)\b/.test(q)) {
    return "An **API (Application Programming Interface)** lets two software applications communicate. A **REST API** uses standard HTTP methods (`GET`, `POST`, `PUT`, `DELETE`) and typically exchanges structured JSON data—like how this app sends prompts to the Gemini or OpenAI API.";
  }

  if (/\b(time|date|today)\b/.test(q)) {
    return `The current local date and time is **${new Date().toLocaleString()}**.`;
  }

  if (/^(hi|hello|hey)\b/.test(q)) {
    return "Hi there! You can ask me to summarize the scraped website, list its links/headings, or ask general questions. For full generative AI answers on any topic, add a free Gemini API key in **AI Settings**.";
  }

  const hasKey = state.settings.provider !== "local" && Boolean(state.settings.apiKey);
  return hasKey
    ? "The external AI provider is temporarily busy right now, and Local Smart Mode didn't find a specific match for that prompt. Please click **Send** again in a few seconds, or ask about the scraped site (e.g., *\"Summarize this site\"*, *\"What are the main headings?\"*, *\"Show important links\"*)."
    : "I'm currently running in **Local Smart Mode** (no external AI API key set), so I specialize in analyzing your scraped website data and answering built-in tech questions.\n\n" +
        "- Ask me: *\"Summarize this site\"*, *\"What are the main headings?\"*, or *\"Show important links\"*.\n" +
        "- Or click **⚙ AI Settings** at the top right to paste a free **Google Gemini API key** for full general-purpose AI conversations!";
}

// ============================================================================
// Chat Message Rendering (Safe Markdown Formatting)
// ============================================================================

function addUserMessage(text) {
  const bubble = document.createElement("div");
  bubble.className = "chat-bubble user";
  bubble.textContent = text;
  const meta = document.createElement("div");
  meta.className = "chat-meta";
  meta.textContent = `You • ${formatTime()}`;
  bubble.appendChild(meta);
  els.chatMessages.appendChild(bubble);
  els.chatMessages.scrollTop = els.chatMessages.scrollHeight;
  return bubble;
}

function addBotMessage(markdownText, isTransient = false) {
  const bubble = document.createElement("div");
  bubble.className = "chat-bubble bot";
  bubble.innerHTML = renderSafeMarkdown(markdownText);
  if (!isTransient) {
    const meta = document.createElement("div");
    meta.className = "chat-meta";
    const modeLabel =
      state.settings.provider !== "local" && state.settings.apiKey
        ? state.settings.provider.toUpperCase()
        : "Local Smart AI";
    meta.textContent = `${modeLabel} • ${formatTime()}`;
    bubble.appendChild(meta);
  }
  els.chatMessages.appendChild(bubble);
  els.chatMessages.scrollTop = els.chatMessages.scrollHeight;
  return bubble;
}

function renderSafeMarkdown(text) {
  const lines = escapeHtml(text).split("\n");
  const htmlParts = [];
  let inList = false;

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
      if (!inList) {
        htmlParts.push("<ul>");
        inList = true;
      }
      htmlParts.push(`<li>${formatInlineMarkdown(trimmed.slice(2))}</li>`);
    } else {
      if (inList) {
        htmlParts.push("</ul>");
        inList = false;
      }
      if (trimmed) {
        htmlParts.push(`<p>${formatInlineMarkdown(trimmed)}</p>`);
      }
    }
  }
  if (inList) htmlParts.push("</ul>");
  return htmlParts.join("");
}

function formatInlineMarkdown(escapedLine) {
  return escapedLine
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/`([^`]+)`/g, "<code>$1</code>");
}

// ============================================================================
// Theme, Settings & Exports
// ============================================================================

function initTheme() {
  let savedTheme = "light";
  try {
    savedTheme = localStorage.getItem(THEME_STORAGE_KEY) || "light";
  } catch {
    savedTheme = "light";
  }
  applyTheme(savedTheme);
}

function toggleTheme() {
  const current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  const next = current === "dark" ? "light" : "dark";
  applyTheme(next);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, next);
  } catch {
    // Ignore storage errors
  }
}

function applyTheme(theme) {
  if (theme === "dark") {
    document.documentElement.setAttribute("data-theme", "dark");
    els.themeToggleBtn.textContent = "☀️ White & Blue";
  } else {
    document.documentElement.removeAttribute("data-theme");
    els.themeToggleBtn.textContent = "🌙 Midnight Mode";
  }
}

function loadSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && typeof saved === "object") {
      if (saved.provider === "gemini" && (!saved.model || saved.model === "gemini-2.0-flash" || saved.model === "gemini-2.5-flash")) {
        saved.model = "gemini-3.8-flash";
        saveSettings(saved);
      }
      return saved;
    }
  } catch {
    // Ignore storage errors
  }
  return { provider: "local", apiKey: "", model: "gemini-3.8-flash" };
}

function saveSettings(settings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage errors
  }
}

function syncSettingsUI() {
  const { provider, apiKey, model } = state.settings;
  els.aiProviderSelect.value = provider || "local";
  els.apiKeyInput.value = apiKey || "";
  els.aiModelInput.value = model || "gemini-3.8-flash";
  toggleProviderFields(els.aiProviderSelect.value);

  if (provider !== "local" && apiKey) {
    els.aiStatusBadge.textContent = `● ${provider.toUpperCase()} Connected`;
    els.aiStatusBadge.className = "status-badge badge-connected";
  } else {
    els.aiStatusBadge.textContent = "● Local Smart Mode";
    els.aiStatusBadge.className = "status-badge badge-local";
  }
}

function toggleProviderFields(provider) {
  const needsKey = provider !== "local";
  els.apiKeyField.classList.toggle("hidden", !needsKey);
  els.modelField.classList.toggle("hidden", !needsKey);
}

function openSettingsModal() {
  els.settingsModal.classList.remove("hidden");
}

function closeSettingsModal() {
  els.settingsModal.classList.add("hidden");
}

function exportJson() {
  if (!state.scrapedData) return;
  downloadFile("scraped-data.json", JSON.stringify(state.scrapedData, null, 2), "application/json");
}

function exportLinksCsv() {
  if (!state.scrapedData) return;
  const header = "Text,URL,Type\n";
  const rows = state.scrapedData.links
    .map((l) => [l.text, l.href, l.type].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
    .join("\n");
  downloadFile("scraped-links.csv", header + rows, "text/csv;charset=utf-8");
}

function downloadFile(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

// ============================================================================
// Helpers
// ============================================================================

function normalizeUrl(input) {
  if (!input) return null;
  const candidate = /^https?:\/\//i.test(input) ? input : `https://${input}`;
  return safeHttpUrl(candidate);
}

function safeHttpUrl(str) {
  try {
    const parsed = new URL(str);
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.href : null;
  } catch {
    return null;
  }
}

function resolveUrl(relativeOrAbsolute, baseUrl) {
  try {
    const resolved = new URL(relativeOrAbsolute, baseUrl);
    return resolved.protocol === "http:" || resolved.protocol === "https:" ? resolved.href : null;
  } catch {
    return null;
  }
}

function cleanText(str) {
  return (str || "").replace(/\s+/g, " ").trim();
}

function truncate(str, max) {
  return str.length > max ? `${str.slice(0, max - 1)}…` : str;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatTime() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

init();
