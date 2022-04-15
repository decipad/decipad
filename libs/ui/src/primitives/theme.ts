import {
  black,
  brand500,
  grey100,
  grey200,
  grey300,
  grey400,
  grey500,
  grey600,
  malibu200,
  malibu700,
  malibu900,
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
  sun500,
  sun700,
  sun900,
  white,
} from './color';
import { cssVar, CssVariableKey, CssVariables, setCssVar } from './var';

export const darkTheme: Record<
  CssVariableKey<keyof CssVariables>,
  CssVariables[keyof CssVariables]
> = {
  ...setCssVar('successColor', brand500.rgb),
  ...setCssVar('dangerColor', red500.rgb),
  ...setCssVar('warningColor', orange500.rgb),

  ...setCssVar('backgroundColor', black.rgb),
  ...setCssVar('iconBackgroundColor', grey500.rgb),
  ...setCssVar('offColor', grey600.rgb),

  ...setCssVar('highlightColor', grey600.rgb),
  ...setCssVar('strongHighlightColor', grey500.rgb),
  ...setCssVar('strongerHighlightColor', grey400.rgb),

  ...setCssVar('weakerTextColor', grey300.rgb),
  ...setCssVar('weakTextColor', grey200.rgb),
  ...setCssVar('normalTextColor', grey100.rgb),
  ...setCssVar('strongTextColor', white.rgb),

  ...setCssVar('weakCatskill', grey200.rgb),
  ...setCssVar('normalCatskill', grey500.rgb),
  ...setCssVar('strongCatskill', grey600.rgb),

  ...setCssVar('weakSulu', brand500.rgb),
  ...setCssVar('normalSulu', sulu700.rgb),
  ...setCssVar('strongSulu', sulu900.rgb),

  ...setCssVar('weakRose', pink200.rgb),
  ...setCssVar('normalRose', pink700.rgb),
  ...setCssVar('strongRose', pink900.rgb),

  ...setCssVar('weakPerfume', perfume200.rgb),
  ...setCssVar('normalPerfume', perfume700.rgb),
  ...setCssVar('strongPerfume', perfume900.rgb),

  ...setCssVar('weakMalibu', malibu200.rgb),
  ...setCssVar('normalMalibu', malibu700.rgb),
  ...setCssVar('strongMalibu', malibu900.rgb),

  ...setCssVar('weakSun', sun500.rgb),
  ...setCssVar('normalSun', sun700.rgb),
  ...setCssVar('strongSun', sun900.rgb),

  ...setCssVar('currentTextColor', cssVar('normalTextColor')),
};
