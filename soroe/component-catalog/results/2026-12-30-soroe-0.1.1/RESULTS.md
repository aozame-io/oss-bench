# 2026-12-30-soroe-0.1.1

Medians; (n x) is the time against Soroe. Every sample is in the JSON files.

## react-full

| tool | rendered | build, cold | build, warm | build CPU | build peak memory | output | first load (gzip) | first load, 10 Mbit/s | dev start, cold | dev start, warm | save to screen | saves that reloaded | all stories as tests | npm install, cold | added packages | added node_modules |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| soroe 0.1.1 | 45/45 | 0.33 s | 0.32 s | 0.60 s | 113 MB | 3.1 MB | 0.6 MB, 15 req | 0.92 s | 0.87 s | 0.95 s | 8 ms | 0/15 | 2.31 s | 11.53 s | 3 | 10.3 MB |
| storybook 11.1.2 | 45/45 | 2.00 s (6.1x) | 1.96 s (6.2x) | 3.88 s | 583 MB | 7.9 MB | 1.9 MB, 76 req | 2.12 s (2.3x) | 3.32 s (3.8x) | 2.97 s (3.1x) | 95 ms (11.3x) | 0/15 | 11.87 s (5.1x) | 17.11 s (1.5x) | 82 | 150.5 MB |

2026-12-30, Intel(R) Xeon(R) Processor @ 2.10GHz, 4 cores, Bun 1.5.0, Node v22.24.0.

## react-full-x20

| tool | rendered | build, cold | build, warm | build CPU | build peak memory | output | first load (gzip) | first load, 10 Mbit/s | dev start, cold | dev start, warm | save to screen | saves that reloaded | all stories as tests |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| soroe 0.1.1 | 45/45 | 0.47 s | 0.51 s | 1.05 s | 168 MB | 5.0 MB | 0.6 MB, 15 req | 0.91 s | 1.30 s | 1.41 s | 11 ms | 0/15 | 13.05 s |
| storybook 11.1.2 | 45/45 | 3.72 s (7.9x) | 3.67 s (7.3x) | 6.86 s | 692 MB | 11.4 MB | 1.9 MB, 76 req | 2.14 s (2.4x) | 3.87 s (3.0x) | 3.36 s (2.4x) | 100 ms (9.0x) | 0/15 | 63.93 s (4.9x) |

2026-12-30, Intel(R) Xeon(R) Processor @ 2.10GHz, 4 cores, Bun 1.5.0, Node v22.24.0.

## react-plain

| tool | rendered | build, cold | build, warm | build CPU | build peak memory | output | first load (gzip) | first load, 10 Mbit/s | dev start, cold | dev start, warm | save to screen | saves that reloaded | npm install, cold | added packages | added node_modules |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| soroe 0.1.1 | 45/45 | 0.31 s | 0.29 s | 0.61 s | 140 MB | 2.3 MB | 0.5 MB, 11 req | 0.78 s | 0.94 s | 0.90 s | 11 ms | 0/15 | 10.93 s | 1 | 6.8 MB |
| storybook 11.1.2 | 45/45 | 1.86 s (5.9x) | 1.88 s (6.4x) | 3.50 s | 555 MB | 7.0 MB | 1.5 MB, 67 req | 1.97 s (2.5x) | 3.27 s (3.5x) | 3.05 s (3.4x) | 86 ms (7.9x) | 0/15 | 12.60 s (1.2x) | 42 | 119.9 MB |
| storybook-rsbuild 4.1.0 | 45/45 | 2.01 s (6.4x) | 1.94 s (6.6x) | 3.87 s | 376 MB | 13.5 MB | 1.7 MB, 80 req | 2.28 s (2.9x) | 3.13 s (3.4x) | 3.23 s (3.6x) | 127 ms (11.6x) | 0/15 | 13.52 s (1.2x) | 166 | 155.9 MB |
| ladle 5.1.1 | 45/45 | 3.24 s (10.3x) | 3.11 s (10.6x) | 5.63 s | 387 MB | 0.9 MB | 0.2 MB, 8 req | 0.62 s (0.8x) | 2.17 s (2.3x) | 1.51 s (1.7x) | 31 ms (2.8x) | 0/15 | 15.87 s (1.5x) | 364 | 58.2 MB |
| storylite 1.6.1 | 45/45 | 1.17 s (3.7x) | 1.25 s (4.3x) | 1.74 s | 309 MB | 1.4 MB | 0.3 MB, 7 req | 0.61 s (0.8x) | 1.65 s (1.8x) | 1.02 s (1.1x) | 269 ms (24.7x) | 15/15 | 8.75 s (0.8x) | 51 | 49.3 MB |
| openstory 0.1.0 | 45/45 | 1.92 s (6.1x) | 1.98 s (6.8x) | 3.09 s | 270 MB | 3.4 MB | 0.3 MB, 15 req | 0.73 s (0.9x) | 1.16 s (1.2x) | 0.88 s (1.0x) | 39 ms (3.6x) | 0/15 | 10.69 s (1.0x) | 84 | 42.1 MB |

2026-12-30, Intel(R) Xeon(R) Processor @ 2.10GHz, 4 cores, Bun 1.5.0, Node v22.24.0.

## react-plain-x20

| tool | rendered | build, cold | build, warm | build CPU | build peak memory | output | first load (gzip) | first load, 10 Mbit/s | dev start, cold | dev start, warm | save to screen | saves that reloaded |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| soroe 0.1.1 | 45/45 | 0.45 s | 0.46 s | 1.07 s | 164 MB | 4.3 MB | 0.5 MB, 11 req | 0.75 s | 1.20 s | 1.08 s | 10 ms | 0/15 |
| storybook 11.1.2 | 45/45 | 3.81 s (8.5x) | 3.74 s (8.2x) | 6.68 s | 664 MB | 10.5 MB | 1.5 MB, 67 req | 1.90 s (2.5x) | 3.28 s (2.7x) | 2.83 s (2.6x) | 69 ms (7.2x) | 0/15 |
| storybook-rsbuild 4.1.0 | 45/45 | 3.71 s (8.3x) | 3.86 s (8.4x) | 7.11 s | 556 MB | 19.4 MB | 1.7 MB, 80 req | 2.25 s (3.0x) | 3.09 s (2.6x) | 3.01 s (2.8x) | 185 ms (19.3x) | 0/15 |
| ladle 5.1.1 | 45/45 | 4.72 s (10.6x) | 4.74 s (10.4x) | 7.89 s | 514 MB | 1.9 MB | 0.2 MB, 8 req | 0.64 s (0.8x) | 2.55 s (2.1x) | 1.63 s (1.5x) | 27 ms (2.8x) | 0/15 |
| storylite 1.6.1 | 45/45 | 2.83 s (6.3x) | 2.85 s (6.2x) | 4.59 s | 360 MB | 9.9 MB | 0.4 MB, 7 req | 0.77 s (1.0x) | 3.23 s (2.7x) | 2.42 s (2.2x) | 832 ms (86.7x) | 15/15 |
| openstory 0.1.0 | 45/45 | 4.63 s (10.4x) | 4.70 s (10.3x) | 6.71 s | 426 MB | 6.3 MB | 0.3 MB, 15 req | 0.73 s (1.0x) | 1.16 s (1.0x) | 0.89 s (0.8x) | 39 ms (4.1x) | 0/15 |

2026-12-30, Intel(R) Xeon(R) Processor @ 2.10GHz, 4 cores, Bun 1.5.0, Node v22.24.0.

## vue-full

| tool | rendered | build, cold | build, warm | build CPU | build peak memory | output | first load (gzip) | first load, 10 Mbit/s | dev start, cold | dev start, warm | save to screen | saves that reloaded | all stories as tests |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| soroe 0.1.1 | 45/45 | 0.52 s | 0.37 s | 1.01 s | 164 MB | 3.1 MB | 0.6 MB, 16 req | 0.97 s | 1.19 s | 1.06 s | 25 ms | 0/15 | 2.02 s |
| storybook 11.1.2 | 45/45 | 2.16 s (4.2x) | 2.12 s (5.7x) | 3.96 s | 586 MB | 7.7 MB | 1.8 MB, 69 req | 2.17 s (2.2x) | 3.56 s (3.0x) | 3.29 s (3.1x) | 51 ms (2.1x) | 0/15 | 9.86 s (4.9x) |

2026-12-30, Intel(R) Xeon(R) Processor @ 2.10GHz, 4 cores, Bun 1.5.0, Node v22.24.0.

## vue-plain

| tool | rendered | build, cold | build, warm | build CPU | build peak memory | output | first load (gzip) | first load, 10 Mbit/s | dev start, cold | dev start, warm | save to screen | saves that reloaded | npm install, cold | added packages | added node_modules |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| soroe 0.1.1 | 45/45 | 0.49 s | 0.32 s | 1.00 s | 164 MB | 2.3 MB | 0.5 MB, 12 req | 0.78 s | 0.98 s | 0.80 s | 18 ms | 0/15 | 11.35 s | 1 | 6.8 MB |
| storybook 11.1.2 | 45/45 | 1.92 s (3.9x) | 1.92 s (6.0x) | 3.39 s | 557 MB | 6.8 MB | 1.4 MB, 61 req | 1.86 s (2.4x) | 3.00 s (3.0x) | 2.64 s (3.3x) | 31 ms (1.7x) | 0/15 | 15.76 s (1.4x) | 120 | 133.7 MB |
| histoire 1.0.0-beta.9 | 45/45 | 4.05 s (8.2x) | 3.93 s (12.2x) | 9.25 s | 750 MB | 16.1 MB | 7.5 MB, 92 req | 2.74 s (3.5x) | 3.94 s (4.0x) | 4.23 s (5.3x) | 48 ms (2.6x) | 0/15 | 22.14 s (1.9x) | 316 | 163.4 MB |

2026-12-30, Intel(R) Xeon(R) Processor @ 2.10GHz, 4 cores, Bun 1.5.0, Node v22.24.0.
