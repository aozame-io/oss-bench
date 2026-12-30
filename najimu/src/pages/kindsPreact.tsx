/** @jsxRuntime automatic */
/** @jsxImportSource preact */
import { render } from 'preact';

import { Kinds } from '#kinds';

const Page = Kinds as () => null;
const root = document.querySelector('#root');
if (root) render(<Page />, root);
