# Sony WH-1000XM6 — Concept Landing Page

A cinematic, scroll-driven product page concept for the Sony WH-1000XM6 headphones. Built as a front-end project to push scroll-based animation and interaction design using nothing but vanilla web technologies.

**Live demo:** https://sony-headphone-1000.vercel.app/

## Overview

As the user scrolls, the headphone visually disassembles into its core components — driver, acoustic seal, mic array — recreating the feel of a teardown video purely through scroll-triggered animation. The page also walks through the product's (fictional) acoustic engineering, noise cancelling intelligence, and hi-res audio features in a section-by-section narrative format.

## Features

- Scroll-triggered "exploded view" animation of the headphone
- Section-based storytelling: Overview → Technology → Noise Cancelling → Specs → Buy
- Custom loading sequence ("Calibrating acoustic chambers...")
- Fully responsive layout
- No animation libraries or frameworks — all logic written from scratch

## Tech Stack

- HTML5
- CSS3
- JavaScript (Vanilla)
- [Vite](https://vitejs.dev/) — build tool & dev server

## Getting Started

Clone the repo and install dependencies:

```bash
git clone https://github.com/ISHANT-AG/SONY-HEADPHONE.git
cd SONY-HEADPHONE
npm install
```

Run the dev server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

## Project Structure

```
SONY-HEADPHONE/
├── public/
│   └── eXPLODED VIEW OF HEADPHONE SONY/   # Image assets for the disassembly animation
├── index.html
├── main.js
├── style.css
├── vite.config.js
├── package.json
└── .gitignore
```

## Author

**Ishant** — [GitHub](https://github.com/ISHANT-AG)

This project is part of an ongoing web development journey focused on building real, polished front-end experiences from scratch.
