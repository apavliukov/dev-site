---
title: 'Two releases of Subotica in 3D, built by parallel coding agents'
seoTitle: 'Parallel Coding Agents: Two Releases of a 3D City'
summary: What changed in my 3D walk around Subotica in versions 1.1 and 1.2, how several Codex and Claude Code sessions built one release, and what the new detail cost.
published: 2026-12-30
---

[Subotica in 3D](/projects/ai-first-3d-city/) is a walk around City Hall in Subotica, Serbia, in the browser. Coding agents write the code. I set the tasks, take the photos and accept the result.

Since I published that case, the walk has had two larger releases and a small one between them. You can [open it here](https://subotica.pavliukov.com/).

## 1.1: a winter square with more life in it

The walk now opens in winter at golden hour, with clouds drifting over the square.

Night joined noon, golden hour and dusk. The street lamps and windows are lit, and the moon comes up in a random phase.

![City Hall at night: lit windows and clock, a full moon on the right, and a street lamp over the lawn.](../../assets/articles/subotica-1-2/night.webp)

_City Hall at night, the light added in 1.1._

There is also more to find on foot. Six places have a sign with a short story. The tower clock shows Belgrade time and strikes the hour. Eight small scenes wait around City Hall, among them a cat, a street musician and a wedding with a brass band.

The walk does not mark or count the scenes. Version 1.1.1 put them on [one map](https://subotica.pavliukov.com/map), together with the places and the sounds. If you would rather not search, here they are:

<div class="embed">
    <iframe src="https://subotica.pavliukov.com/map?layer=scenes&lang=en" title="Map of the square with eight small scenes and a picture of each" loading="lazy"></iframe>
</div>

_The scenes on the map. Click a number, or [open the map on its own](https://subotica.pavliukov.com/map?layer=scenes)._

## 1.2: closer to the real square

The plan for 1.2 came from my notes and photos: what in the walk was still wrong or missing.

The library door is guarded by two bearded atlantes. In the walk they were stacks of eight-sided rings and looked like mannequins. An agent sculpted them again, mostly from one close-up photo. The two figures differ from each other, as they do on the building.

![The two atlantes and the golden eagle over the library door: my photo on the left, the 3D model on the right.](../../assets/articles/subotica-1-2/atlantes-photo-model.webp)

_My photo of the library door, and the model in 1.2._

The Holy Trinity column was a plain cylinder. It now has figures, a cloud and a gilded sunburst. Liberty Square got its yellow brick circle, a red post box, older trees and two food kiosks.

![Two places before and after. Above, plain slabs on Liberty Square, then a circle of yellow bricks with spokes. Below, a plain white column in the park, then a tall monument with figures and a golden sunburst.](../../assets/articles/subotica-1-2/before-after.webp)

_Liberty Square and the Holy Trinity column, before and after._

South of City Hall there is now a car park with marked bays and ten cars. The map data has only its outline, so the number and angle of the bays are estimates from photos.

![Parked cars in marked bays beside the red south facade of City Hall at golden hour.](../../assets/articles/subotica-1-2/car-park.webp)

_The car park between City Hall and the music school._

## How several agents built one release

The visual part of 1.2 was five tasks. Each had its own session and its own Git branch.

| Task                                    | Agent       |
| --------------------------------------- | ----------- |
| Park monuments                          | Codex       |
| Paving, parking bays, the yellow circle | Codex       |
| Post box, trees and kiosks              | Codex       |
| Library atlantes                        | Claude Code |
| Parked cars                             | Claude Code |

A few rules kept them out of each other's way:

- **One owner for shared files.** Only the paving task could change the script that generates the streets. The cars and the kiosks started from its branch.
- **One release branch.** Every task came in through a pull request, with a code review by an agent and passing tests. I looked at the result before each merge.
- **One session for the devices.** Two benchmarks on one laptop spoil each other. So a single session runs all measurements on my laptop and phone, once per release.
- **My word at the end.** Nothing is merged or published until I say so.

## What the checks caught

**A frozen screen.** The clouds in 1.1 looked fine and the walk stayed fast. But on my laptop the first change of light now froze the picture for up to 1.4 seconds. The device run showed it before the release. The agent spread the work over about thirty frames, and the longest pause went back to 0.9 seconds, the same as without clouds.

**Dry jugs that sounded wet.** One 1.2 task removed the water from the bronze jugs in the park, because my December photo shows none. Meanwhile 1.1.1 had moved the sounds to the new map. Once the two met, the jugs were dry but still splashed on the map. The review found it while the branches were being merged.

## What the detail cost

I compared 1.2 with 1.1.1 on a laptop with Intel Iris Xe graphics, full screen at 2560 × 1600.

|                           |    1.1.1 |      1.2 |
| ------------------------- | -------: | -------: |
| Whole route, golden hour  | 53.6 FPS | 53.2 FPS |
| Whole route, dusk         | 54.0 FPS | 52.9 FPS |
| Opening view, golden hour | 45.3 FPS | 43.8 FPS |
| JavaScript, compressed    |   319 kB |   690 kB |

My Samsung phone held 60 FPS everywhere on its route.

The opening view was the hard call. On the full route it lost 8.1%, over my limit of 5%. Measured alone, it lost 2.5%. I accepted that for this release. Almost all of the extra download is the library sculptures.

Release 1.1 went out before its final run, and I measured it afterwards. For 1.2 the measurements came first.

The full list of changes is in the [changelog](https://github.com/apavliukov/subotica-3d-explorer/blob/main/CHANGELOG.md), and the reports are in the [repository](https://github.com/apavliukov/subotica-3d-explorer/tree/main/docs/performance).
