# Results

Written by `bun run bench`. Do not edit. What is measured and why is in [the README](../README.md).

2026-12-30, Chrome 159.0.8154.112, Bun 1.5.0, Vite 8.4.6, React 19.3.1, Intel(R) Xeon(R) Processor @ 2.60GHz × 4, 10 rounds (3 on a server and with 10,000 rows). Less is better everywhere. The big number is the median, and the middle half of the runs lies between the small ones. The times are only good to compare rows of the same table: another machine gives others.

## Size

JS and CSS that the library adds to an app, gzipped, without React, in KB.

|  | A button | 12 kinds of components |
| --- | --: | --: |
| Najimu 0.2.1-alpha.10 | 6.4 | 17.4 |
| Mantine 9.9.3 | 20.6 | 73.9 |
| MUI 9.6.0 | 35.3 | 78.5 |
| Chakra UI 3.38.0 | 42.3 | 96.5 |
| Ant Design 6.7.5 | 51.9 | 141.8 |

esbuild keeps the styles of every component of Najimu, also of those that are not used. With it, the button alone brings 25.1 KB of CSS.

Najimu with each framework that it works with. A whole app with the same 12 kinds, and the framework in it, in KB.

|  | The whole app |
| --- | --: |
| React | 84.1 |
| Preact | 22.9 |
| hono/jsx | 28.7 |

## First display

The screen with 12 kinds of components, drawn in the browser. The network has 150 ms of latency and 1600 kbit/s, and the processor is slowed down 4 times.

|  | Until something shows (ms) | Work of the main thread (ms) |
| --- | --: | --: |
| Najimu 0.2.1-alpha.10 | 1016 <sub>989–1052</sub> | 407 <sub>370–471</sub> |
| Mantine 9.9.3 | 1334 <sub>1325–1366</sub> | 479 <sub>458–525</sub> |
| MUI 9.6.0 | 1450 <sub>1437–1493</sub> | 549 <sub>532–638</sub> |
| Chakra UI 3.38.0 | 1952 <sub>1904–2054</sub> | 980 <sub>932–1113</sub> |
| Ant Design 6.7.5 | 2040 <sub>1980–2132</sub> | 871 <sub>788–975</sub> |
| HTML only | 830 <sub>813–847</sub> | 274 <sub>264–308</sub> |

## Drawing on a server

`renderToString` in Bun, after warming up. The HTML is that of the 12 kinds, gzipped. MUI, Chakra UI and Ant Design write their styles into it; Najimu and Mantine have them in a CSS file, which counts in the sizes above.

|  | 12 kinds (ms) | A table with 1,000 rows (ms) | HTML (KB) |
| --- | --: | --: | --: |
| Najimu 0.2.1-alpha.10 | 0.15 <sub>0.14–0.16</sub> | 7.5 <sub>6.5–7.6</sub> | 1.1 |
| Mantine 9.9.3 | 1.56 <sub>1.56–1.72</sub> | 117 <sub>117–118</sub> | 2.2 |
| MUI 9.6.0 | 1.42 <sub>1.42–1.45</sub> | 106 <sub>104–106</sub> | 5.7 |
| Chakra UI 3.38.0 | 3.50 <sub>3.47–3.75</sub> | 215 <sub>214–226</sub> | 11.6 |
| Ant Design 6.7.5 | 22.35 <sub>21.94–23.05</sub> | 135 <sub>135–141</sub> | 23.4 |
| HTML only | 0.03 <sub>0.03–0.03</sub> | 5.4 <sub>5.1–5.4</sub> | 0.5 |

## 300 cards

Each with an avatar, a badge, a checkbox and a button.

|  | Show (ms) | Change one (ms) | Memory (MB) | Elements |
| --- | --: | --: | --: | --: |
| Najimu 0.2.1-alpha.10 | 63 <sub>62–64</sub> | 22 <sub>20–23</sub> | 1.5 <sub>1.5–1.5</sub> | 3,001 |
| Mantine 9.9.3 | 261 <sub>233–268</sub> | 95 <sub>91–100</sub> | 8.1 <sub>8.1–8.1</sub> | 5,402 |
| MUI 9.6.0 | 241 <sub>221–248</sub> | 132 <sub>122–138</sub> | 15 <sub>15–15</sub> | 4,200 |
| Chakra UI 3.38.0 | 367 <sub>356–377</sub> | 209 <sub>204–229</sub> | 22 <sub>22–22</sub> | 4,200 |
| Ant Design 6.7.5 | 368 <sub>346–378</sub> | 124 <sub>121–127</sub> | 23 <sub>23–23</sub> | 4,500 |
| HTML only | 34 <sub>32–36</sub> | 10 <sub>9.5–11</sub> | 0.9 <sub>0.9–0.9</sub> | 2,100 |

## A table with 1,000 rows

6 columns, with a badge and a button in each row. The plain table of each library. Ant Design has only one table, which can do more.

|  | Show (ms) | Change one (ms) | Turn the order (ms) | Memory (MB) | Elements |
| --- | --: | --: | --: | --: | --: |
| Najimu 0.2.1-alpha.10 | 161 <sub>156–169</sub> | 33 <sub>32–33</sub> | 129 <sub>124–135</sub> | 2.7 <sub>2.7–2.7</sub> | 9,012 |
| Mantine 9.9.3 | 437 <sub>417–452</sub> | 231 <sub>206–235</sub> | 341 <sub>335–351</sub> | 11 <sub>11–11</sub> | 12,012 |
| MUI 9.6.0 | 436 <sub>419–462</sub> | 247 <sub>234–260</sub> | 338 <sub>328–356</sub> | 30 <sub>30–30</sub> | 10,011 |
| Chakra UI 3.38.0 | 542 <sub>509–573</sub> | 332 <sub>306–348</sub> | 408 <sub>398–434</sub> | 34 <sub>34–34</sub> | 9,010 |
| Ant Design 6.7.5 | 708 <sub>667–754</sub> | 366 <sub>342–388</sub> | 450 <sub>424–480</sub> | 66 <sub>66–66</sub> | 10,023 |
| HTML only | 132 <sub>128–140</sub> | 26 <sub>24–27</sub> | 111 <sub>102–118</sub> | 2.2 <sub>2.2–2.2</sub> | 9,010 |

## A table that sorts and chooses by itself

Only the libraries that have one. `DataTable` of Najimu (with more than 200 rows) and `Table virtual` draw only the rows near what is in sight: that is faster, but the search of the browser does not find the others. Printing shows all rows of `DataTable`, but only those in sight of `Table virtual`.

### 1,000 rows

|  | Show (ms) | Change one (ms) | Sort by a column (ms) | Choose a row (ms) | Memory (MB) | Elements |
| --- | --: | --: | --: | --: | --: | --: |
| Najimu 0.2.1-alpha.10 `DataTable` | 41 <sub>37–44</sub> | 7.5 <sub>6.5–8.0</sub> | 19 <sub>19–20</sub> | 11 <sub>11–12</sub> | 1.1 <sub>1.1–1.1</sub> | 399 |
| Ant Design 6.7.5 `Table` | 1038 <sub>994–1075</sub> | 503 <sub>472–506</sub> | 746 <sub>720–771</sub> | 561 <sub>549–605</sub> | 85 <sub>85–85</sub> | 14,039 |
| Ant Design 6.7.5 `Table virtual` | 172 <sub>164–182</sub> | 32 <sub>29–33</sub> | 57 <sub>52–63</sub> | 36 <sub>34–42</sub> | 4.0 <sub>4.0–4.0</sub> | 198 |

### 10,000 rows

|  | Show (ms) | Change one (ms) | Sort by a column (ms) | Choose a row (ms) | Memory (MB) | Elements |
| --- | --: | --: | --: | --: | --: | --: |
| Najimu 0.2.1-alpha.10 `DataTable` | 41 <sub>40–42</sub> | 11 <sub>10.0–11</sub> | 28 <sub>27–33</sub> | 15 <sub>14–16</sub> | 2.6 <sub>2.6–2.6</sub> | 399 |
| Ant Design 6.7.5 `Table` | 8144 <sub>7573–8416</sub> | 4876 <sub>4747–4998</sub> | 9118 <sub>8643–9320</sub> | 7218 <sub>6832–7220</sub> | 827 <sub>827–827</sub> | 140,039 |
| Ant Design 6.7.5 `Table virtual` | 156 <sub>148–159</sub> | 30 <sub>29–32</sub> | 71 <sub>66–71</sub> | 39 <sub>36–39</sub> | 6.4 <sub>6.4–6.4</sub> | 198 |
