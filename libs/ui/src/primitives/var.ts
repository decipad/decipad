import type { Property } from 'csstype';
import { grey200 } from '.';

import { black, grey100, grey300, grey400, offWhite, white } from './color';

export interface CssVariables {
  readonly backgroundColor: Property.Color;
  readonly offColor: Property.Color;

  readonly highlightColor: Property.Color;

  readonly weakTextColor: Property.Color;
  readonly normalTextColor: Property.Color;
  readonly strongTextColor: Property.Color;

  readonly weakIconBackgroundColor: Property.Color;
  readonly weakIconColor: Property.Color;
  readonly normalIconColor: Property.Color;

  readonly currentTextColor: Property.Color;
}
const defaults: CssVariables = {
  backgroundColor: white.rgb,
  offColor: offWhite.rgb,

  highlightColor: grey100.rgb,

  weakTextColor: grey300.rgb,
  normalTextColor: grey400.rgb,
  strongTextColor: black.rgb,

  weakIconBackgroundColor: grey200.rgb,
  weakIconColor: grey300.rgb,
  normalIconColor: grey400.rgb,

  get currentTextColor() {
    return cssVar('normalTextColor');
  },
};

export function cssVar<V extends keyof CssVariables>(
  name: V
): Exclude<CssVariables[V], undefined> {
  // This needs to be cast because we're cheating here:
  // We're claiming to return a concrete value for a CSS property such as `color`,
  // but really we're always returning a `var(--deci-something)` string.
  // However, this has the advantage that it prevents assigning a CSS variable to an unsuitable CSS property,
  // e.g. `var(--deci-some-color)` to `display`.
  return `var(--deci-${name}, ${defaults[name]})` as Exclude<
    CssVariables[V],
    undefined
  >;
}
export function setCssVar<V extends keyof CssVariables>(
  name: V,
  value: CssVariables[V]
): Record<`--deci-${V}`, CssVariables[V]> {
  // This needs to be cast because
  // TypeScript widens the dynamic propery key to plain `string`
  return {
    [`--deci-${name}`]: value,
  } as unknown as Record<`--deci-${V}`, CssVariables[V]>;
}
