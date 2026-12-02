# WebPulse AI — Web Scraping Application & AI Chatbot

**Assignment 3 (CLO 3)** — Built with HTML, CSS, and JavaScript.

## Features
- **Website Scraping & Parsing**: Enter any website URL (or choose a preset / paste raw HTML) to fetch the page, parse the DOM (`DOMParser`), and extract:
  - Page title & meta description
  - Headings (`H1`–`H4`)
  - Extracted paragraphs and text blocks
  - Internal & external hyperlinks (with live search filter)
  - Images with `alt` text
  - Word count & top keyword frequencies
- **Organized Data UI & Exports**: View extracted data across organized tabs (**Overview**, **Headings & Text**, **Links**, **Images**, **Raw JSON**) and export results as **JSON** or **CSV**.
- **AI-Powered Chatbot**:
  - Ask questions grounded in the scraped website content (summaries, headings, links, keyword search, Q&A) **as well as** general questions.
  - Supports **Google Gemini API** and **OpenAI API** via **⚙ AI Settings** (keys stored locally in browser `localStorage`).
  - Includes a built-in **Local Smart Assistant** fallback so the app works immediately even without an API key.

## Project Files
- `index.html` — Application layout, organized data tabs, chatbot panel, and AI settings modal
- `style.css` — Responsive dashboard styling
- `script.js` — Web scraping engine, HTML DOM parser, UI renderer, and AI chatbot logic
- `server.js` — Optional zero-dependency Node.js server providing `/api/scrape` (avoids browser CORS limits)

## How to Run

### Option 1: Open Directly in Browser (Simplest)
1. Open `index.html` in Chrome, Edge, or Firefox.
2. Enter a URL (or click one of the preset buttons) and click **Scrape Website**.
3. Use the chatbot on the right to ask questions about the scraped site or general questions.

### Option 2: Run with Local Node.js Server (Recommended for scraping any site)
If a website blocks public CORS proxies, run the built-in Node.js server (requires Node.js 18+):
```bash
node server.js
```
Then open `http://localhost:3000` in your browser.

### Optional: Connect Real AI (Gemini or OpenAI)
1. Click **⚙ AI Settings** in the top-right corner.
2. Choose **Google Gemini** (get a free API key from Google AI Studio) or **OpenAI**.
3. Paste your API key and click **Save Settings**.
