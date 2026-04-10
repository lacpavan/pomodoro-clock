# Pomodoro Clock

A focused work timer built with vanilla web technologies.

![HTML](https://img.shields.io/badge/HTML-orange?style=flat-square)
![CSS](https://img.shields.io/badge/CSS-blue?style=flat-square)
![JavaScript](https://img.shields.io/badge/JavaScript-yellow?style=flat-square)
![No dependencies](https://img.shields.io/badge/no_dependencies-green?style=flat-square)

## Overview

A lightweight Pomodoro timer that follows the classic workflow: a focused work session, a short break, and a longer break after every four completed work sessions. No build step, no dependencies — just open `index.html` and go.

## Features

- 25-minute work sessions with 5-minute short breaks by default
- Long break (10 min) automatically triggered every 4 completed sessions
- Configurable durations before starting
- Start, pause, stop, and reset controls
- Audio alert via the Web Audio API when a session ends
- Responsive layout for desktop and mobile

## Project structure

```text
pomodoro/
├── index.html
├── styles.css
├── script.js
└── README.md
```

## Getting started

1. Clone or download the repository.
2. Open `index.html` in any modern browser.

No package manager or build tool required.

## Controls

| Button | Behavior |
|--------|----------|
| `Start` | Begins the current session |
| `Pause` | Pauses the running timer |
| `Stop` | Resets the current session to its full duration |
| `Reset` | Returns to the first work session and clears the cycle count |

## Customization

Work session length, short break duration, and long break duration can all be adjusted directly in the interface before starting the timer.

## How it works

1. The timer starts in a work session.
2. When it ends, the app switches to a break automatically.
3. After 4 completed work sessions, the next break becomes a long break.
4. The cycle counter resets when `Reset` is pressed.

## Roadmap

- Completed session counter
- Persistent preferences via `localStorage`
- Theme options
- Keyboard accessibility improvements
