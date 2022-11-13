import type { Property } from 'csstype';
import { theme as lightTheme } from './themes/light';

export interface CssVariables {
  readonly successColor: Property.Color;
  readonly dangerColor: Property.Color;
  readonly warningColor: Property.Color;
  readonly notebookStateDangerLight: Property.Color;
  readonly notebookStateDangerHeavy: Property.Color;
  readonly notebookStateWarningLight: Property.Color;
  readonly notebookStateWarningHeavy: Property.Color;
  readonly notebookStateOkLight: Property.Color;
  readonly notebookStateOkHeavy: Property.Color;
  readonly notebookStateDisabledLight: Property.Color;
  readonly notebookStateDisabledHeavy: Property.Color;
  readonly backgroundColor: Property.Color;
  readonly tintedBackgroundColor: Property.Color;
  readonly iconBackgroundColor: Property.Color;
  readonly offColor: Property.Color;
  readonly highlightColor: Property.Color;
  readonly strongHighlightColor: Property.Color;
  readonly strongerHighlightColor: Property.Color;
  readonly weakerTextColor: Property.Color;
  readonly weakTextColor: Property.Color;
  readonly normalTextColor: Property.Color;
  readonly strongTextColor: Property.Color;
  readonly currentTextColor: Property.Color;
  readonly iconColorDark: Property.Color;
  readonly weakerSlashIconColor: Property.Color;
  readonly weakSlashIconColor: Property.Color;
  readonly strongSlashIconColor: Property.Color;
  readonly normalDroplineColor: Property.Color;
  readonly errorDialogColor: Property.Color;
  readonly errorDialogWarning: Property.Color;
  readonly errorDialogError: Property.Color;
  readonly bubbleColor: Property.Color;
  readonly bubbleBackground: Property.Color;
  readonly errorPageGradientEnd: Property.Color;
  readonly mutationAnimationColor: Property.Color;
  readonly variableHighlightTextColor: Property.Color;
  readonly variableHighlightColor: Property.Color;
  readonly magicNumberTextColor: Property.Color;
  readonly tableSelectionBackgroundColor: Property.Color;
  readonly tableFocusColor: Property.Color;
  readonly liveDataBackgroundColor: Property.Color;
}

const defaults: CssVariables = lightTheme;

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
  // TypeScript widens the dynamic property key to plain `string`
  return {
    [`${cssVariablePrefix}${name}`]: value,
  } as unknown as Record<CssVariableKey<V>, CssVariables[V]>;
}
