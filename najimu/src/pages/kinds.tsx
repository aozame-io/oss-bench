import { createRoot } from 'react-dom/client';

import { Kinds } from '#kinds';

const root = document.querySelector('#root');
if (root) createRoot(root).render(<Kinds />);
