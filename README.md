<p align="center"><img src="logo.svg" alt="Cyber-Security-Library-Bot logo" width="100"></p>

**[Live project website](https://abdelbarakh.github.io/Cyber-Security-Library-Bot/)** · [How it works — 11 languages](HOW_IT_WORKS.md) · [Technical architecture](ARCHITECTURE.md)

# Cyber Security Library

A small web project for the course Internettechnologien.

## Idea

The website shows a small digital library with cyber security books. Users can search books, filter by category and ask a simple chatbot about books, chapters or topics.

## Technology

- Frontend: HTML, CSS and JavaScript
- Backend: Node.js with Express
- Data: Small JSON file in `data/books.json`

## Run

```bash
npm install
npm start
```

Open:

```text
http://localhost:3000
```

## Example Bot Questions

- Where is the firewall chapter?
- Which book explains OWASP?
- Do you have something about incident tickets?
- Where can I find Linux permissions?

## Recovered archival version
Work in progress; recovered from 5 July 2026 archive `library-bot(1).zip`. The updated server implements deterministic keyword matching and varied response templates, not an LLM. Catalog entries are illustrative/unverified, not evidence of real holdings. No copyrighted book text is bundled. Source syntax checks passed with Node.js 24; local runtime smoke checks passed for the homepage, six-entry catalog, firewall question and empty input. Browser UX and hosted API are not validated. Use `npm ci` with the remediated lockfile. No release or production claims.

[Status](STATUS.md) · [Roadmap](ROADMAP.md) · [Architecture](ARCHITECTURE.md) · [Case study](CASE_STUDY.md) · [Security](SECURITY.md)

