# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A Czech-language webinar registration landing page for "AI Automatizace pro Váš Byznys" (AI Automation for Your Business). It is a **zero-dependency, no-build-step** static site: just three files served directly.

## Development

No build system, package manager, or runtime is needed. Open `index.html` directly in a browser or serve the project root with any static file server, e.g.:

```bash
python3 -m http.server 8080
# or
npx serve .
```

There are no automated tests, linters, or CI pipelines.

## Architecture

| File | Role |
|------|------|
| `index.html` | All page structure and content (Czech copy, form, sections) |
| `styles.css` | All styling via CSS custom properties |
| `script.js` | All interactivity — form validation, localStorage persistence, scroll animations |

### CSS Custom Properties (`styles.css`)

Colours and shadows are defined as variables at `:root`. Change the design system there rather than in individual rules:

- `--primary-color: #6366f1` (indigo)
- `--secondary-color: #10b981` (emerald)

Responsive breakpoints: **968 px** (two-column → one-column) and **640 px** (mobile).

### Form & Registration Flow (`script.js`)

Registrations are stored in **`localStorage`** under the key `webinar_registrations` as a JSON array — there is no backend. The displayed attendee count is a simulated base number (127) plus the real localStorage count.

Stubs for **Google Analytics** (`gtag`) and **Facebook Pixel** (`fbq`) are present in the submit handler but only fire if those globals exist on the page.

### Countdown & Webinar Date

The target date is hard-coded as `2026-01-15` in `script.js`. Update this constant if the webinar date changes.
