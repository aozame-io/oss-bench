# Results

Written by `bun run bench`. Do not edit. What is measured and why is in [the README](../README.md).

2026-12-30, Chrome 159.0.8154.112, Bun 1.5.0, Vite 8.4.6, React 19.3.1, Intel(R) Xeon(R) Processor @ 2.10GHz × 4, 10 rounds (3 on a server and with 10,000 rows). Less is better everywhere. The big number is the median, and the middle half of the runs lies between the small ones. The times are only good to compare rows of the same table: another machine gives others.

## Size

JS and CSS that the library adds to an app, gzipped, without React, in KB.

|  | A button | 12 kinds of components |
| --- | --: | --: |
| Najimu 0.2.1-alpha.8 | 6.4 | 17.4 |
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
| Najimu 0.2.1-alpha.8 | 966 <sub>961–980</sub> | 336 <sub>328–349</sub> |
| Mantine 9.9.3 | 1314 <sub>1312–1328</sub> | 445 <sub>436–471</sub> |
| MUI 9.6.0 | 1418 <sub>1404–1441</sub> | 515 <sub>497–568</sub> |
| Chakra UI 3.38.0 | 1852 <sub>1805–1875</sub> | 882 <sub>829–919</sub> |
| Ant Design 6.7.5 | 1984 <sub>1943–2067</sub> | 788 <sub>752–882</sub> |
| HTML only | 822 <sub>813–834</sub> | 272 <sub>258–287</sub> |

## Drawing on a server

`renderToString` in Bun, after warming up. The HTML is that of the 12 kinds, gzipped. MUI, Chakra UI and Ant Design write their styles into it; Najimu and Mantine have them in a CSS file, which counts in the sizes above.

|  | 12 kinds (ms) | A table with 1,000 rows (ms) | HTML (KB) |
| --- | --: | --: | --: |
| Najimu 0.2.1-alpha.8 | 0.14 <sub>0.13–0.16</sub> | 8.3 <sub>7.5–8.4</sub> | 1.1 |
| Mantine 9.9.3 | 1.77 <sub>1.76–1.80</sub> | 133 <sub>125–139</sub> | 2.2 |
| MUI 9.6.0 | 1.92 <sub>1.78–2.15</sub> | 119 <sub>118–130</sub> | 5.7 |
| Chakra UI 3.38.0 | 3.31 <sub>3.23–3.41</sub> | 224 <sub>221–235</sub> | 11.6 |
| Ant Design 6.7.5 | 24.69 <sub>23.87–24.93</sub> | 147 <sub>141–158</sub> | 23.4 |
| HTML only | 0.03 <sub>0.03–0.03</sub> | 6.3 <sub>5.0–6.4</sub> | 0.5 |

## 300 cards

Each with an avatar, a badge, a checkbox and a button.

|  | Show (ms) | Change one (ms) | Memory (MB) | Elements |
| --- | --: | --: | --: | --: |
| Najimu 0.2.1-alpha.8 | 53 <sub>49–56</sub> | 19 <sub>18–21</sub> | 1.5 <sub>1.5–1.5</sub> | 3,001 |
| Mantine 9.9.3 | 202 <sub>199–210</sub> | 80 <sub>79–81</sub> | 8.1 <sub>8.1–8.1</sub> | 5,402 |
| MUI 9.6.0 | 182 <sub>180–191</sub> | 107 <sub>105–111</sub> | 15 <sub>15–15</sub> | 4,200 |
| Chakra UI 3.38.0 | 311 <sub>309–317</sub> | 183 <sub>180–189</sub> | 22 <sub>22–22</sub> | 4,200 |
| Ant Design 6.7.5 | 306 <sub>297–308</sub> | 109 <sub>107–114</sub> | 23 <sub>23–23</sub> | 4,500 |
| HTML only | 31 <sub>29–32</sub> | 9.2 <sub>8.2–9.5</sub> | 0.9 <sub>0.9–0.9</sub> | 2,100 |

## A table with 1,000 rows

6 columns, with a badge and a button in each row. The plain table of each library. Ant Design has only one table, which can do more.

|  | Show (ms) | Change one (ms) | Turn the order (ms) | Memory (MB) | Elements |
| --- | --: | --: | --: | --: | --: |
| Najimu 0.2.1-alpha.8 | 130 <sub>128–133</sub> | 28 <sub>27–30</sub> | 109 <sub>105–115</sub> | 2.7 <sub>2.7–2.7</sub> | 9,012 |
| Mantine 9.9.3 | 367 <sub>340–384</sub> | 171 <sub>169–179</sub> | 290 <sub>284–298</sub> | 11 <sub>11–11</sub> | 12,012 |
| MUI 9.6.0 | 338 <sub>329–346</sub> | 192 <sub>189–203</sub> | 281 <sub>279–288</sub> | 30 <sub>30–30</sub> | 10,011 |
| Chakra UI 3.38.0 | 400 <sub>392–407</sub> | 246 <sub>238–251</sub> | 314 <sub>311–326</sub> | 34 <sub>34–34</sub> | 9,010 |
| Ant Design 6.7.5 | 589 <sub>560–608</sub> | 306 <sub>295–317</sub> | 380 <sub>373–391</sub> | 66 <sub>66–66</sub> | 10,023 |
| HTML only | 113 <sub>112–114</sub> | 23 <sub>22–23</sub> | 89 <sub>87–90</sub> | 2.2 <sub>2.2–2.2</sub> | 9,010 |

## A table that sorts and chooses by itself

Only the libraries that have one. `Table virtual` draws only the rows in sight: that is faster, but the search of the browser and printing do not find the others.

### 1,000 rows

|  | Show (ms) | Change one (ms) | Sort by a column (ms) | Choose a row (ms) | Memory (MB) | Elements |
| --- | --: | --: | --: | --: | --: | --: |
| Najimu 0.2.1-alpha.8 `DataTable` | 203 <sub>200–205</sub> | 41 <sub>38–42</sub> | 149 <sub>146–155</sub> | 52 <sub>49–71</sub> | 7.8 <sub>7.8–7.8</sub> | 12,029 |
| Ant Design 6.7.5 `Table` | 827 <sub>817–854</sub> | 414 <sub>408–424</sub> | 696 <sub>665–707</sub> | 514 <sub>499–525</sub> | 85 <sub>85–85</sub> | 14,039 |
| Ant Design 6.7.5 `Table virtual` | 131 <sub>126–137</sub> | 22 <sub>22–24</sub> | 46 <sub>44–48</sub> | 33 <sub>33–33</sub> | 4.0 <sub>4.0–4.0</sub> | 198 |

### 10,000 rows

|  | Show (ms) | Change one (ms) | Sort by a column (ms) | Choose a row (ms) | Memory (MB) | Elements |
| --- | --: | --: | --: | --: | --: | --: |
| Najimu 0.2.1-alpha.8 `DataTable` | 1786 <sub>1757–1790</sub> | 276 <sub>261–295</sub> | 1911 <sub>1906–1915</sub> | 357 <sub>355–363</sub> | 73 <sub>73–73</sub> | 120,029 |
| Ant Design 6.7.5 `Table` | 6817 <sub>6768–6987</sub> | 5211 <sub>5200–5332</sub> | 9672 <sub>9650–9728</sub> | 7387 <sub>7366–7601</sub> | 827 <sub>827–827</sub> | 140,039 |
| Ant Design 6.7.5 `Table virtual` | 138 <sub>131–140</sub> | 28 <sub>27–32</sub> | 54 <sub>53–55</sub> | 48 <sub>47–49</sub> | 6.4 <sub>6.4–6.4</sub> | 198 |
