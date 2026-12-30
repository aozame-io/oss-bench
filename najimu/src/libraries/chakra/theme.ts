/**
 * What the looks of the components are written with: colors, sizes, fonts. `defaultBaseConfig` has none of it, and the
 * guide to a small bundle does not say so: without it a button has neither a color nor a height. The recipes of the
 * components that are used come on top.
 */
import {
  animationStyles,
  breakpoints,
  globalCss,
  keyframes,
  layerStyles,
  semanticTokens,
  textStyles,
  tokens,
} from '@chakra-ui/react/theme';

export const PAGE = { preflight: true, globalCss, cssVarsPrefix: 'chakra' } as const;
export const THEME = {
  animationStyles,
  breakpoints,
  keyframes,
  layerStyles,
  semanticTokens,
  textStyles,
  tokens,
};
