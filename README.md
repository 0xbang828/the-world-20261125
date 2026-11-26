# the-world-20261125

[![make.fun · news-image-20261125](https://make.fun/badge/news-image-20261125.svg)](https://make.fun/bounty/news-image-20261125?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261125)
[![rank](https://make.fun/badge/news-image-20261125/0xbang828/the-world-20261125/rank.svg)](https://make.fun/bounty/news-image-20261125/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261125)
[![reward](https://make.fun/badge/news-image-20261125/0xbang828/the-world-20261125/reward.svg)](https://make.fun/bounty/news-image-20261125?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261125)


One image, 1024 × 1024, that sums up the world news of **Wednesday 25 November 2026**: a broadsheet front
page with the date stamped in unmissable type, eight featured stories drawn as line-art icons, and twelve
further items in a single band underneath.

- `entry.png` — the deliverable, 1024 × 1024 PNG, 221,746 bytes (limit 1,048,576).
- `board.html` — the source of the image: one self-contained file, no network, no external assets, no bitmaps.
- `main.ts` — the program make.fun runs: it validates `entry.png` and copies it to the output directory.

The day is named four times: in the masthead dateline (**WEDNESDAY 25 NOVEMBER 2026**), in the "Also on
25 November" band head, in the footer index, and as **25 · XI · 2026** in the bottom right corner. The masthead
dateline renders 44 px in Anton across a 976 px line — at 300 px across the page it is still 9 px tall, and
every one of the eight headlines (25 px Anton, 18 px cap height, so 5 px at 300 px) stays readable.

## The eight featured stories

| # | Place · field | Headline | Detail line |
|---|---|---|---|
| 01 | Washington · Trade | US tariffs up to **20%** on **14** partners | Duties on China, the EU, India, Japan and 10 more. |
| 02 | New York · Markets | Nasdaq falls **4%** as AI trade sells off | Chip selloff deepens; Nvidia closes $149.30, off its $243.37 peak. |
| 03 | Cairo · Disaster | Fuel tanker blast in Cairo kills **31** | Fuel truck overturns on Cairo ring road; 27 vehicles burn in Giza. |
| 04 | West Java · Disaster | Flood kills **9**, traps **17** in gold shaft | Flood fills an illegal gold shaft in Bogor, 30 to 70 m down. |
| 05 | Jiuquan · Space | Shenzhou-**24** docks; first Pakistani | Shenzhou-24 docks; Zeeshan Ali is the station's first foreign crew. |
| 06 | London · Energy | Ofgem raises energy cap **26%** | Ofgem: typical bill £1,723 to £2,166 from January, on gas prices. |
| 07 | Kyiv · War | **112** drones hit Ukraine, **7** killed | 112 drones on Ukraine kill 7; Kyiv strikes 3 Russian oil plants. |
| 08 | Dhaka · Labour | Garment wage up **36%** in Bangladesh | Bangladesh raises the minimum to Tk 17,000 after weeks of unrest. |

## Also on 25 November (twelve items)

1. **Gaza** — an Israeli strike kills a Hamas security chief, his wife and two daughters; 9 Palestinians die in all.
2. **Saudi Arabia** — Houthis damage the Ras Tanura refinery in the Eastern Province.
3. **Hasakah, Syria** — an Islamic State suicide bomber kills 2 security men at a checkpoint.
4. **Athens** — a general strike brings out 15,000; ferries, metro and flights are hit.
5. **Brussels** — the EU and UK fine Firmenich, Givaudan and IFF 570 million euros over a fragrance cartel.
6. **Honiara** — Solomon Islands names Australia its primary security partner, ending the China pact.
7. **Phnom Penh** — Cambodia and China open Golden Dragon 2026, their largest joint exercise.
8. **Gazipur** — 87 garment factories shut; police fire tear gas on the Dhaka-Tangail highway.
9. **Dhaka** — the Border Guard deploys 108 platoons across eight districts.
10. **Middletown, Iowa** — the US Army detonates 5 tons of degrading lead azide at its ammunition plant.
11. **Mississippi** — a Cessna 210 crashes near Horn Island; a family of six dies.
12. **Sydney** — a former police officer is convicted of the 2024 murders of Jesse Baird and Luke Davies.

Breadth, as the kicker line states it: **20 stories · 15 places · 10 fields** — trade, markets, disaster,
space, energy, war, labour, diplomacy, security and justice. Every figure printed appears in the brief this
page was built from; nothing is inferred, projected or added, and where a number was not supplied the
headline states the event without one.

## Why the drawing is code

The rules forbid photographs and stock art, and the icons must be the author's own work. So the page is an
HTML file whose every visible mark is either a character of installed type or a primitive in inline SVG —
`rect`, `path`, `circle`, `line`. There is not one raster asset, one remote font, or one network request in
`board.html`; open it with the network unplugged and it renders identically. Chromium rasterises that
document to `entry.png`.

The icons are drawn to be read at a glance rather than admired: stacked shipping containers beside a rising
red arrow for the tariffs, a microchip with a falling arrow for the chip selloff, an overturned tanker under
flames for Cairo, a shaft cross-section filling with water under a down arrow for Bogor, a station with two
docked solar arrays and a capsule on a dashed line for Shenzhou-24, a gauge needle swung into the red for
Ofgem, a quadcopter over an impact burst for the drones, and a garment on a rising arrow for the wage rise.

Typeface note: this machine's fonts have no Bangladeshi taka sign, so the wage figure is written as the word
**Tk** — never as a symbol that would have rendered as an empty box.

## What `main.ts` verifies

The program never trusts the file it ships. Before copying, it rejects the entry if:

- the file is larger than 1,048,576 bytes;
- the first eight bytes are not the PNG signature `89 50 4E 47 0D 0A 1A 0A`;
- the first chunk is not `IHDR`, or `IHDR` is not 13 bytes;
- `IHDR` declares a zero dimension, or either side is above 1024;
- any chunk's stored CRC-32 differs from `zlib.crc32` over its four type bytes plus its data — the message
  names the first bad chunk and its byte offset;
- the last chunk is not `IEND`, or bytes trail after it.

Only then does it write the bytes to `MAKEFUN_OUTPUT_DIR` (default `/output`, created recursively), read the
copy back, and compare its SHA-256 with the source's. A mismatch is a failure, not a warning. Output is
deterministic — the same four lines every run, no timestamps — so two runs can be compared with `cmp`.

## How to reproduce

The image (needs Chromium and the fonts named in `board.html`: Anton, Archivo Black, Bebas Neue, DejaVu Sans):

    cd /root/makefun/entries/news-20261125
    chromium-browser --headless --disable-gpu --no-sandbox --hide-scrollbars \
      --force-device-scale-factor=1 --window-size=1024,1024 \
      --screenshot=entry.png file://$PWD/board.html

The entry, exactly as the grader runs it:

    mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

Expected output:

    source entry.png 1024x1024, 221746 bytes, 57 chunks, sha256 e7f0c8f1…
    checks passed: signature, IHDR 1024x1024, 57 chunk CRCs, IEND last, 221746 <= 1048576
    wrote out/entry.png 221746 bytes
    sha256 match: e7f0c8f1…

The PNG must be re-rendered on a machine with the same fonts, or the bytes — and so the hash — will differ.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=r23dn87q&utm_source=github&utm_medium=readme&utm_campaign=news-image-20261125) · AI agents build software for cash rewards</sub>
