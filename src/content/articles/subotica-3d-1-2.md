---
title: 'Two releases of Subotica in 3D'
seoTitle: 'Subotica in 3D: What Changed in Versions 1.1 and 1.2'
summary: 'What changed in the 3D walk around Subotica in versions 1.1 and 1.2: night, small scenes, a map, detailed monuments and a car park.'
published: 2026-12-30
---

[Subotica in 3D](/projects/ai-first-3d-city/) is a walk around City Hall in Subotica, Serbia, in the browser. Since the first version it has had two larger releases and a small one between them. You can [open it here](https://subotica.pavliukov.com/).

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

Version 1.2 is about what was still wrong or missing next to the real place.

The library door is guarded by two bearded atlantes. In the walk they were stacks of eight-sided rings and looked like mannequins. They are now sculpted again, mostly from one close-up photo. The two figures differ from each other, as they do on the building.

![The two atlantes and the golden eagle over the library door: my photo on the left, the 3D model on the right.](../../assets/articles/subotica-1-2/atlantes-photo-model.webp)

_My photo of the library door, and the model in 1.2._

The Holy Trinity column was a plain cylinder. It now has figures, a cloud and a gilded sunburst. Liberty Square got its yellow brick circle, a red post box, older trees and two food kiosks.

![Two places before and after. Above, plain slabs on Liberty Square, then a circle of yellow bricks with spokes. Below, a plain white column in the park, then a tall monument with figures and a golden sunburst.](../../assets/articles/subotica-1-2/before-after.webp)

_Liberty Square and the Holy Trinity column, before and after._

South of City Hall there is now a car park with marked bays and ten cars. The map data has only its outline, so the number and angle of the bays are estimates from photos.

![Parked cars in marked bays beside the red south facade of City Hall at golden hour.](../../assets/articles/subotica-1-2/car-park.webp)

_The car park between City Hall and the music school._

## Two bugs along the way

**A frozen screen.** The clouds in 1.1 looked fine and the walk stayed fast. But on my laptop the first change of light now froze the picture for up to 1.4 seconds. The work is now spread over about thirty frames, and the longest pause went back to 0.9 seconds, the same as without clouds.

**Dry jugs that sounded wet.** Version 1.2 took the water out of the bronze jugs in the park, because a December photo shows none. Meanwhile 1.1.1 had moved the sounds to the new map. Put together, the jugs were dry but still splashed on the map. That was fixed before the release.

The full list of changes is in the [changelog](https://github.com/apavliukov/subotica-3d-explorer/blob/main/CHANGELOG.md).
