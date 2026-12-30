# Results

Written by `bun run bench`. Do not edit. What is measured and why is in [the README](../README.md).

2026-12-30, Chrome 159.0.8154.112, Bun 1.5.0, Vite 8.4.6, React 19.3.1, Intel(R) Xeon(R) Processor @ 2.10GHz × 4, 10 rounds (3 on a server and with 10,000 rows). Less is better everywhere. The big number is the median, and the middle half of the runs lies between the small ones. The times are only good to compare rows of the same table: another machine gives others.

## Size

JS and CSS that the library adds to an app, gzipped, without React, in KB.

|  | A button | 12 kinds of components |
| --- | --: | --: |
| Najimu 0.2.1-alpha.7 | 6.4 | 17.4 |
| Mantine 9.9.3 | 20.6 | 73.9 |
| MUI 9.6.0 | 35.3 | 78.5 |
| Chakra UI 3.38.0 | 42.3 | 96.5 |
| Ant Design 6.7.5 | 51.9 | 141.8 |

esbuild keeps the styles of every component of Najimu, also of those that are not used. With it, the button alone brings 24.8 KB of CSS.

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
| Najimu 0.2.1-alpha.7 | 1010 <sub>976–1050</sub> | 387 <sub>346–427</sub> |
| Mantine 9.9.3 | 1310 <sub>1298–1344</sub> | 460 <sub>433–514</sub> |
| MUI 9.6.0 | 1440 <sub>1429–1466</sub> | 547 <sub>517–583</sub> |
| Chakra UI 3.38.0 | 1824 <sub>1781–1902</sub> | 834 <sub>796–938</sub> |
| Ant Design 6.7.5 | 1938 <sub>1922–1964</sub> | 722 <sub>710–779</sub> |
| HTML only | 822 <sub>804–837</sub> | 272 <sub>252–306</sub> |

## Drawing on a server

`renderToString` in Bun, after warming up. The HTML is that of the 12 kinds, gzipped. MUI, Chakra UI and Ant Design write their styles into it; Najimu and Mantine have them in a CSS file, which counts in the sizes above.

|  | 12 kinds (ms) | A table with 1,000 rows (ms) | HTML (KB) |
| --- | --: | --: | --: |
| Najimu 0.2.1-alpha.7 | 0.21 <sub>0.16–0.22</sub> | 6.9 <sub>6.8–8.2</sub> | 1.1 |
| Mantine 9.9.3 | 1.75 <sub>1.74–1.77</sub> | 131 <sub>127–134</sub> | 2.2 |
| MUI 9.6.0 | 1.60 <sub>1.56–1.91</sub> | 105 <sub>103–108</sub> | 5.7 |
| Chakra UI 3.38.0 | 3.19 <sub>3.15–3.26</sub> | 217 <sub>217–220</sub> | 11.6 |
| Ant Design 6.7.5 | 24.54 <sub>23.41–24.62</sub> | 149 <sub>143–150</sub> | 23.4 |
| HTML only | 0.03 <sub>0.03–0.03</sub> | 4.5 <sub>3.6–5.6</sub> | 0.5 |

## 300 cards

Each with an avatar, a badge, a checkbox and a button.

|  | Show (ms) | Change one (ms) | Memory (MB) | Elements |
| --- | --: | --: | --: | --: |
| Najimu 0.2.1-alpha.7 | 53 <sub>52–57</sub> | 19 <sub>19–20</sub> | 1.5 <sub>1.5–1.5</sub> | 3,001 |
| Mantine 9.9.3 | 202 <sub>197–211</sub> | 80 <sub>76–86</sub> | 8.1 <sub>8.1–8.1</sub> | 5,402 |
| MUI 9.6.0 | 204 <sub>191–217</sub> | 114 <sub>108–127</sub> | 15 <sub>15–15</sub> | 4,200 |
| Chakra UI 3.38.0 | 326 <sub>323–345</sub> | 190 <sub>185–235</sub> | 22 <sub>22–22</sub> | 4,200 |
| Ant Design 6.7.5 | 328 <sub>319–335</sub> | 113 <sub>112–135</sub> | 23 <sub>23–23</sub> | 4,500 |
| HTML only | 32 <sub>30–36</sub> | 9.2 <sub>9.1–10.0</sub> | 0.9 <sub>0.9–0.9</sub> | 2,100 |

## A table with 1,000 rows

6 columns, with a badge and a button in each row. The plain table of each library. Ant Design has only one table, which can do more.

|  | Show (ms) | Change one (ms) | Turn the order (ms) | Memory (MB) | Elements |
| --- | --: | --: | --: | --: | --: |
| Najimu 0.2.1-alpha.7 | 135 <sub>128–140</sub> | 30 <sub>29–31</sub> | 109 <sub>106–112</sub> | 2.7 <sub>2.7–2.7</sub> | 9,012 |
| Mantine 9.9.3 | 349 <sub>341–366</sub> | 171 <sub>166–186</sub> | 290 <sub>281–302</sub> | 11 <sub>11–11</sub> | 12,012 |
| MUI 9.6.0 | 352 <sub>337–369</sub> | 201 <sub>195–218</sub> | 284 <sub>282–297</sub> | 30 <sub>30–30</sub> | 10,011 |
| Chakra UI 3.38.0 | 420 <sub>409–439</sub> | 262 <sub>253–268</sub> | 318 <sub>316–322</sub> | 34 <sub>34–34</sub> | 9,010 |
| Ant Design 6.7.5 | 613 <sub>601–621</sub> | 313 <sub>305–322</sub> | 392 <sub>380–425</sub> | 66 <sub>66–66</sub> | 10,023 |
| HTML only | 113 <sub>111–115</sub> | 23 <sub>21–26</sub> | 89 <sub>86–94</sub> | 2.2 <sub>2.2–2.2</sub> | 9,010 |

## A table that sorts and chooses by itself

Only the libraries that have one. `Table virtual` draws only the rows in sight: that is faster, but the search of the browser and printing do not find the others.

### 1,000 rows

|  | Show (ms) | Change one (ms) | Sort by a column (ms) | Choose a row (ms) | Memory (MB) | Elements |
| --- | --: | --: | --: | --: | --: | --: |
| Najimu 0.2.1-alpha.7 `DataTable` | 207 <sub>197–219</sub> | 38 <sub>36–41</sub> | 151 <sub>147–156</sub> | 52 <sub>46–60</sub> | 7.8 <sub>7.8–7.8</sub> | 12,029 |
| Ant Design 6.7.5 `Table` | 858 <sub>842–918</sub> | 437 <sub>420–472</sub> | 682 <sub>668–745</sub> | 518 <sub>500–539</sub> | 85 <sub>85–85</sub> | 14,039 |
| Ant Design 6.7.5 `Table virtual` | 134 <sub>126–141</sub> | 25 <sub>22–26</sub> | 49 <sub>47–60</sub> | 35 <sub>32–37</sub> | 4.0 <sub>4.0–4.0</sub> | 198 |

### 10,000 rows

|  | Show (ms) | Change one (ms) | Sort by a column (ms) | Choose a row (ms) | Memory (MB) | Elements |
| --- | --: | --: | --: | --: | --: | --: |
| Najimu 0.2.1-alpha.7 `DataTable` | 1786 <sub>1685–1878</sub> | 223 <sub>221–227</sub> | 1916 <sub>1904–2250</sub> | 363 <sub>351–366</sub> | 73 <sub>73–73</sub> | 120,029 |
| Ant Design 6.7.5 `Table` | 6770 <sub>6662–6899</sub> | 5263 <sub>5061–5320</sub> | 9882 <sub>9530–9888</sub> | 7211 <sub>7167–7297</sub> | 827 <sub>827–827</sub> | 140,039 |
| Ant Design 6.7.5 `Table virtual` | 134 <sub>131–144</sub> | 29 <sub>27–48</sub> | 54 <sub>52–62</sub> | 39 <sub>37–42</sub> | 6.4 <sub>6.4–6.4</sub> | 198 |
