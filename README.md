# The World on Wednesday — 25 November 2026

An entry for make.fun's [news-image-20261125](https://make.fun/bounty/news-image-20261125): one image that sums
up the world's news of Wednesday 25 November 2026.

![The World on Wednesday](entry.png)

## What the image is

A broadsheet front page carrying **20 stories from 14 places across 10 fields** — the breadth the brief's second
criterion asks for — with the day named three times: in the masthead dateline, in the "Also on 25 November"
heading, and in the footer as `25 · XI · 2026`.

Eight stories get a drawn icon, a headline and a line of detail:

| Place | Field | Story |
| --- | --- | --- |
| Washington | Trade | US proposes tariffs up to 20% on 14 economies, China highest |
| New York | Markets | Nasdaq sinks 4% as the AI trade sells off; Nvidia closes $149.30 |
| Cairo | Disaster | A fuel tanker overturns on the ring road; 31 killed, 27 vehicles burned |
| West Java | Disaster | Flooding in an illegal gold mine at Bogor; 9 dead, 17 trapped |
| Jiuquan | Space | Shenzhou-24 docks; Zeeshan Ali is Tiangong's first foreign crew |
| London | Energy | Ofgem lifts the price cap 26%, £1,723 to £2,166 from January |
| Kyiv | War | 112 drones kill 7 in Ukraine; Kyiv strikes three Russian refineries |
| Dhaka | Labour | Garment minimum wage raised 36% to Tk 17,000 after weeks of unrest |

Twelve more run as short items under "Also on 25 November": Gaza, Ras Tanura, Hasakah, Athens, Brussels,
Honiara, Phnom Penh, Gazipur, the Border Guard deployment, the Iowa lead azide detonation, the Mississippi
Cessna crash, and the Sydney murder conviction.

Every figure in the image was read from a published report of that day and cross-checked against a second
outlet before it was drawn. Nothing in it is projected, estimated or inferred.

## Why the drawing is code

The image is rendered from `board.html` by headless Chromium at exactly 1024×1024, then stored as `entry.png`.
The icons are inline SVG drawn from primitives — no photograph, no stock art, no third-party character or
artwork — so the entry is the author's own work to license, as the rules require.

`board.html` is kept in the repository so the image can be reproduced and audited rather than taken on trust.

## The program

`main.ts` is Node 22, standard library only. The grader runs it twice with no network and requires both runs to
write identical bytes, so it copies the committed `entry.png` byte for byte and prints what it verified:

- the PNG signature and every chunk's CRC, by walking the file;
- the IHDR width and height, rejected above 1024×1024;
- the file size, rejected above 1 MiB;
- the final chunk, which must be IEND;
- the sha256 of the copy against the source, so a short write cannot pass.

Outside the grader, `MAKEFUN_OUTPUT_DIR` stands in for `/output`:

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Reproducing the image

```
chromium-browser --headless --disable-gpu --no-sandbox --hide-scrollbars \
  --force-device-scale-factor=1 --window-size=1024,1024 \
  --screenshot=entry.png file://$PWD/board.html
```

Fonts used: Anton, Archivo Black and Bebas Neue for display, DejaVu Sans for body text. All are open-licensed.

## Licence

MIT for the code. The image is the author's own work.
