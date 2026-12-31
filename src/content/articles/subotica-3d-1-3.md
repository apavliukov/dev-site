---
title: 'Snow and New Year lights in 3D Subotica'
seoTitle: 'Subotica in 3D 1.3: Snow, New Year Lights and Two Seasons'
summary: 'What changed in version 1.3 of the 3D walk around Subotica: snow, New Year decorations, a choice of season and a taller theater.'
published: 2026-12-31
---

[Subotica in 3D](/projects/ai-first-3d-city/) is a walk around City Hall in Subotica, Serbia, in the browser. Version 1.3 came out on December 30, a day after [version 1.2](/articles/subotica-3d-1-2/), and most of it is about winter. You can [open it here](https://subotica.pavliukov.com/).

## Winter or autumn

The walk already opened in winter, but without snow. Now it lies on the lawns, roofs, benches and branches. Snowfall is off at the start: press J or tap the snowflake button to turn it on.

You can also change the season during the walk, next to the light or with the G key. Autumn has green lawns, colored trees and running fountains. The walk goes on from the same spot.

![The same view of City Hall twice: in autumn with a green lawn, colored trees and the Blue Fountain, and in winter with snow, bare trees and a long white tent over the fountain.](../../assets/articles/subotica-1-3/seasons.webp)

_The same place in autumn and in winter._

The white tent on the right is real: the Blue Fountain spends every winter under it. The New Fountain by the theater is dry in winter, so both are silent until you switch to autumn.

## New Year lights

The decorations follow the ones on the real square. Santa and a sleigh with presents stand on the lawn in front of City Hall, next to two deer made of wire and lights.

![The snowy lawn at night: a small and a large deer made of glowing wire, Santa waving with a sack on his back, and a red sleigh under a street lamp.](../../assets/articles/subotica-1-3/night-lawn.webp)

_The lawn in front of City Hall at night._

A fir with lights stands by the theater, "2027" hangs between two trees behind the kiosks, and some street lamps carry snowflakes and stars. On the dry New Fountain there is a fountain made of lights, with three swans beside it.

![Three night views: a tall fir covered in strings of lights, the number 2027 glowing above two kiosks, and white glowing swans on a snowy flower bed.](../../assets/articles/subotica-1-3/lights.webp)

_The fir by the theater, "2027" behind the kiosks and the swans by the New Fountain._

You can [open the walk at night](https://subotica.pavliukov.com/?time=night) right away.

## Real stars

The sky now has stars at dusk and at night, and they are not random dots. Their positions come from a catalog and match the sky over Subotica at ten in the evening in late December, with Orion in the south.

## A taller theater

The National Theater was too low. The top of its entrance was at about 11 meters, while new photos suggest about 16. It is taller now, with carved capitals on the columns, ocher walls and the name in three languages: Serbian, Hungarian and Croatian.

![The theater entrance twice: a low white portico without a name, then a taller one with ornate columns, ocher walls and a three-line sign.](../../assets/articles/subotica-1-3/theater.webp)

_The theater in 1.2 and in 1.3._

The same photos corrected smaller things: the east cupola of City Hall, the paving with its yellow brick bands, the lamps, the kiosks and the post box. There are two more rows of trees, and a small model of the city center with a bench beside the statue of Bíró Károly.

## One bug along the way

**A stutter every time the picture adapted.** When a computer cannot keep up, the walk lowers its resolution for a while. On my laptop each such change could stop the picture for about a tenth of a second. The cause was the canvas itself: the browser had to allocate it again at every step. Now the canvas keeps its size, and only the scene inside it is drawn smaller. At golden hour, dusk and night the typical pause went from 83 to 50 milliseconds. It is shorter, but not gone.

The full list of changes is in the [changelog](https://github.com/apavliukov/subotica-3d-explorer/blob/main/CHANGELOG.md).
