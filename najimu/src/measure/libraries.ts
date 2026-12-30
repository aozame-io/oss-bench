/** Who is compared. The folder in `src/libraries/` has the screens */
export type Library = {
  id: string;
  name: string;
  /** The package whose version the results show. `null`: only the browser */
  from: string | null;
  /** How it draws on a server, from `src/libraries/` */
  draw: string;
};

export const LIBRARIES: readonly Library[] = [
  { id: 'najimu', name: 'Najimu', from: '@najimu/ui', draw: 'draw.tsx' },
  { id: 'mantine', name: 'Mantine', from: '@mantine/core', draw: 'draw.tsx' },
  { id: 'mui', name: 'MUI', from: '@mui/material', draw: 'drawEmotion.tsx' },
  { id: 'chakra', name: 'Chakra UI', from: '@chakra-ui/react', draw: 'drawEmotion.tsx' },
  { id: 'antd', name: 'Ant Design', from: 'antd', draw: 'antd/draw.tsx' },
  { id: 'html', name: 'HTML only', from: null, draw: 'draw.tsx' },
];
