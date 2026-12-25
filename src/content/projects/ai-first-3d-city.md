---
title: 'AI-first development: Subotica in 3D, built with coding agents'
seoTitle: 'Subotica in 3D: A City Center Built with AI Coding Agents'
summary: The center of Subotica, Serbia, as a 3D walk in the browser. Coding agents wrote the code; I set the tasks, collected the evidence and checked the result.
stack:
    - OpenAI Codex
    - Claude Code
    - Three.js
    - Python
    - OpenStreetMap
    - Docker
    - GitHub Actions
    - Cloudflare Workers
role: Own project
period: December 2026
order: 1
published: 2026-12-22
updated: 2026-12-25
cover: ../../assets/work/subotica/cover-noon.jpg
coverDark: ../../assets/work/subotica/cover-dusk.jpg
coverAlt: 'Subotica City Hall in the 3D walk: a red facade with a patterned roof and a tall clock tower, seen across a lawn, with the Blue Fountain on the right.'
ogImage:
    src: /og/ai-first-3d-city.jpg
    alt: 'Subotica City Hall in the 3D walk at golden hour, with the title "AI-first development: Subotica in 3D, built with coding agents".'
links:
    - label: Open the 3D walk
      href: https://subotica.pavliukov.com/
    - label: Repository on GitHub
      href: https://github.com/apavliukov/subotica-3d-explorer
---

## Context

I am a backend engineer. I had never worked with 3D graphics, Three.js or map data, and that was the point: I wanted to see how far coding agents can take one developer in an unfamiliar field, and what it takes to trust the result.

The subject is 300 × 300 meters around City Hall in Subotica, Serbia. The place is real, so every mistake shows.

## Problem

An agent will happily build a convincing city that does not exist, and report that the work is done. The map gives exact building outlines, but not one of the 97 buildings has a height for the whole building, and only nine have a floor count.

Reading the code would not have saved me: I did not know the libraries. I needed other ways to check the result.

## What I did

![The workflow: evidence and written context go to the coding agents, their work passes automated checks, then I walk the scene and either send back a fix or a new photo, or release it to the public site.](../../assets/diagrams/agent-workflow.svg)

- **Context in the repository, not in a chat.** The plan with acceptance checks, the architecture and two project skills are files, so a new session continues from written decisions.
- **A model for each kind of work.** Routine work went to GPT-6.2 Sol in Codex, later to Claude Opus 5.5 and 5.6 in Claude Code. Shapes, textures and the problems Sol got stuck on went to GPT-6.3 Astra.
- **Evidence instead of imagination.** I took 148 photos on two walks. The agents turned their window rhythm, colors and roof shapes into geometry. Every building height records its origin: the map, a floor count or an estimate.
- **Checks that do not take the agent's word.** More than 200 automated tests cover the client, including geometry and collisions. CI tests and deploys each release, then compares the public files with the build.
- **Acceptance on foot.** I found many mistakes in screenshots and while walking the scene. An agent put the theater's columned entrance in the wrong place, although the map outline was correct. I took more photos on site, and we corrected it over several rounds.
- **A refactor I asked for.** Once the scene worked, I had the code split into modules, with linting and type checks. A hash of every mesh shows whether the scene changed.
- **Measure, then fix.** On my stronger laptop full screen dropped to 40–50 FPS, so I asked for a way to profile the public site. The agent built a hidden profiler: a fixed automatic walk that records every frame. I ran it and handed over the report. The evening effects drew too many pixels; the fix limits them in motion. The same walk went from 43–44 to 59–60 FPS at golden hour and dusk.

- **A test bench for the ear.** No automated test can say that a fountain is too loud. So the sound has a page of its own: a map where I move the listener, hear each source and see how far it carries. It runs the same sound code as the walk. After listening, I had the two big fountains carry one and a half times farther, and the Blue Fountain made almost three times quieter.

<div class="embed">
    <iframe src="https://subotica.pavliukov.com/sound" title="Sound map of the square: move the listener and hear the fountains, the clock bell, birds and footsteps" loading="lazy"></iframe>
</div>

_The sound test page. Turn the sound on and drag the dot, or [open it on its own](https://subotica.pavliukov.com/sound). The browser synthesizes every sound; there are no audio files._

![The Vojnich palace twice: my photo of its red facade with a corner bay and a balcony, and the finished 3D model with the same bay, balcony and arches.](../../assets/work/subotica/vojnich-photo-model.webp)

_The Vojnich palace: my photo and the model the agents built from it._

![Three buildings before and after. Above, gray blocks with identical windows; below, a green facade with wide arches, a yellow corner house with a small spire and a long cream building with a rounded gable.](../../assets/work/subotica/facades-before-after.webp)

_What the map data gave, and the same buildings after work from photos._

![The theater twice: an early version with flat columns on a plain side wall, and the current one with a white columned entrance at the front and a glass hall behind it.](../../assets/work/subotica/theater-before-after.webp)

_The theater: columns on the wrong wall, and the entrance where it really is._

## Result

The first version was public on the day of the first commit. Three days later the walk had 79 buildings, two working fountains, sound and three times of day. It works on phones too: the left thumb walks with an on-screen joystick, the right one looks around. I keep working on it.

![City Hall at four stages: a plain orange block, first facades and a spire, a detailed tower and roof, and the current version with daylight and shadows.](../../assets/work/subotica/city-hall-stages.webp)

_City Hall from the first morning to the fourth day._

![One view of City Hall in three vertical strips: noon with a blue sky, golden hour with a pink horizon, and dusk with a deep purple sky.](../../assets/work/subotica/times-of-day.webp)

_One view at noon, golden hour and dusk._

![The walk on a phone screen, upright and sideways: a round joystick at the bottom left, a small map and menu buttons at the top right.](../../assets/work/subotica/phone.webp)

_The phone layout, with the joystick in use._

![The desktop walk with a list of keys and a small map, next to the full map seen from above with City Hall in the middle.](../../assets/work/subotica/walk-and-map.webp)

_The walk on a desktop, and the whole area on the map._
