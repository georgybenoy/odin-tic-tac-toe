# Tic Tac Toe

A responsive, two-player Tic Tac Toe game built with vanilla HTML, CSS, and JavaScript for [The Odin Project](https://www.theodinproject.com/) curriculum.

![Tic Tac Toe Gameplay Screenshot](assets/screenshot.png)

## Features

- **Modular JavaScript Architecture**: Game state and DOM rendering are cleanly separated using IIFEs (module pattern), factory functions, and closures with minimal global code.
- **Custom Player Names**: Editable Player X and Player O name inputs with live turn indicator updates.
- **Turn & Result Highlights**: Active player cards, status banner updates, SVG stroke animations on marker placement, ghost hover previews, and winning-line highlights.
- **Safe Board Interaction**: Prevents moves before starting, on already occupied cells, and after a win or draw.
- **Responsive Design**: Adapts cleanly across desktop and mobile viewports with keyboard accessibility and reduced-motion support.

## Project Structure

- `index.html` — Semantic page markup, player setup cards, status banner, 3×3 grid, and game controls.
- `style.css` — Responsive layout, color tokens, marker SVG animations, and active/winner/draw states.
- `script.js` — Core game modules (`Gameboard`, `Player`, `GameController`) and DOM controller (`DisplayController`).
- `assets/screenshot.png` — Application preview image.

## Architecture Overview

- `Gameboard` *(IIFE)*: Encapsulates the 3×3 array state (`getBoard`, `getCell`, `placeMarker`, `isFull`, `reset`).
- `Player` *(Factory)*: Creates player objects with encapsulated name and marker (`getName`, `setName`, `getMarker`).
- `GameController` *(Factory)*: Orchestrates turns, move validation, win detection across all 8 lines, draw detection, and round restarts.
- `DisplayController` *(IIFE)*: Binds UI events and renders board state, turn badges, and match results to the DOM.

## Running Locally

Open `index.html` directly in your browser, or serve the directory locally:

```bash
npx serve .
```
