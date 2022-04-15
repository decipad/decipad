import type { Property } from 'csstype';
import {
  black,
  brand500,
  grey100,
  grey200,
  grey400,
  grey300,
  grey500,
  grey600,
  malibu200,
  malibu700,
  malibu900,
  sun500,
  sun700,
  sun900,
  offWhite,
  orange500,
  perfume200,
  perfume700,
  perfume900,
  pink200,
  pink700,
  pink900,
  red500,
  sulu700,
  sulu900,
  white,
  swatchBorder,
} from './color';

export interface CssVariables {
  // Accent

  readonly successColor: Property.Color;
  readonly dangerColor: Property.Color;
  readonly warningColor: Property.Color;

  // Fill

  readonly backgroundColor: Property.Color;
  readonly iconBackgroundColor: Property.Color;
  readonly offColor: Property.Color;

  // Highlighting

  readonly highlightColor: Property.Color;
  readonly strongHighlightColor: Property.Color;
  readonly strongerHighlightColor: Property.Color;

  // Text
  readonly weakerTextColor: Property.Color;
  readonly weakTextColor: Property.Color;
  readonly normalTextColor: Property.Color;
  readonly strongTextColor: Property.Color;

  readonly currentTextColor: Property.Color;

  // Swatches
  readonly weakCatskill: Property.Color;
  readonly normalCatskill: Property.Color;
  readonly strongCatskill: Property.Color;

  readonly weakSulu: Property.Color;
  readonly normalSulu: Property.Color;
  readonly strongSulu: Property.Color;

  readonly weakSun: Property.Color;
  readonly normalSun: Property.Color;
  readonly strongSun: Property.Color;

  readonly weakRose: Property.Color;
  readonly normalRose: Property.Color;
  readonly strongRose: Property.Color;

  readonly weakPerfume: Property.Color;
  readonly normalPerfume: Property.Color;
  readonly strongPerfume: Property.Color;

  readonly weakMalibu: Property.Color;
  readonly normalMalibu: Property.Color;
  readonly strongMalibu: Property.Color;
}

const defaults: CssVariables = {
  successColor: brand500.rgb,
  dangerColor: red500.rgb,
  warningColor: orange500.rgb,

  backgroundColor: white.rgb,
  iconBackgroundColor: grey200.rgb,
  offColor: offWhite.rgb,

  highlightColor: grey100.rgb,
  strongHighlightColor: grey200.rgb,
  strongerHighlightColor: grey300.rgb,

  weakerTextColor: grey400.rgb,
  weakTextColor: grey500.rgb,
  normalTextColor: grey600.rgb,
  strongTextColor: black.rgb,

  weakCatskill: grey200.rgb,
  normalCatskill: grey500.rgb,
  strongCatskill: grey600.rgb,

  weakSulu: brand500.rgb,
  normalSulu: sulu700.rgb,
  strongSulu: sulu900.rgb,

  weakSun: sun500.rgb,
  normalSun: sun700.rgb,
  strongSun: sun900.rgb,

  weakRose: pink200.rgb,
  normalRose: pink700.rgb,
  strongRose: pink900.rgb,

  weakPerfume: perfume200.rgb,
  normalPerfume: perfume700.rgb,
  strongPerfume: perfume900.rgb,

  weakMalibu: malibu200.rgb,
  normalMalibu: malibu700.rgb,
  strongMalibu: malibu900.rgb,

  get currentTextColor() {
    return cssVar('normalTextColor');
  },
};

interface Swatch {
  name: string;
  base: Property.Color;
  highlight: Property.Color;
  dark: Property.Color;
}

export const swatchBorderColor = swatchBorder.rgb;

export function colorSwatches(): Swatch[] {
  return [
    {
      name: 'Catskill',
      base: cssVar('weakCatskill'),
      highlight: cssVar('normalCatskill'),
      dark: cssVar('strongCatskill'),
    },
    {
      name: 'Sulu',
      base: cssVar('weakSulu'),
      highlight: cssVar('normalSulu'),
      dark: cssVar('strongSulu'),
    },
    {
      name: 'Sun',
      base: cssVar('weakSun'),
      highlight: cssVar('normalSun'),
      dark: cssVar('strongSun'),
    },
    {
      name: 'Rose',
      base: cssVar('weakRose'),
      highlight: cssVar('normalRose'),
      dark: cssVar('strongRose'),
    },
    {
      name: 'Perfume',
      base: cssVar('weakPerfume'),
      highlight: cssVar('normalPerfume'),
      dark: cssVar('strongPerfume'),
    },
    {
      name: 'Malibu',
      base: cssVar('weakMalibu'),
      highlight: cssVar('normalMalibu'),
      dark: cssVar('strongMalibu'),
    },
  ];
}

const cssVariablePrefix = '--deci-';
export type CssVariableKey<V extends keyof CssVariables> =
  `${typeof cssVariablePrefix}${V}`;

export function cssVar<V extends keyof CssVariables>(
  name: V
): Exclude<CssVariables[V], undefined> {
  // This needs to be cast because we're cheating here:
  // We're claiming to return a concrete value for a CSS property such as `color`,
  // but really we're always returning a `var(--deci-something)` string.
  // However, this has the advantage that it prevents assigning a CSS variable to an unsuitable CSS property,
  // e.g. `var(--deci-some-color)` to `display`.
  return `var(${cssVariablePrefix}${name}, ${defaults[name]})` as Exclude<
    CssVariables[V],
    undefined
  >;
}
export function setCssVar<V extends keyof CssVariables>(
  name: V,
  value: CssVariables[V]
): Record<CssVariableKey<V>, CssVariables[V]> {
  // This needs to be cast because
  // TypeScript widens the dynamic propery key to plain `string`
  return {
    [`${cssVariablePrefix}${name}`]: value,
  } as unknown as Record<CssVariableKey<V>, CssVariables[V]>;
}
