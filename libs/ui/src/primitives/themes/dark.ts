import {
  blue100,
  blue200,
  blue300,
  blue500,
  blue700,
  brand100,
  brand200,
  brand500,
  brand600,
  brand700,
  grey100,
  grey200,
  grey300,
  grey500,
  grey600,
  grey700,
  offBlack,
  offWhite,
  orange100,
  orange300,
  orange500,
  orange600,
  orange700,
  purple200,
  purple500,
  purple600,
  purple700,
  purple800,
  purple900,
  red100,
  red300,
  red50,
  red500,
  red600,
  red700,
  teal200,
  teal800,
  white,
  yellow200,
  yellow300,
  yellow500,
  yellow700,
} from '../color';
import { cssVar, CssVariables } from '../var';

export const theme: CssVariables = {
  theme: 'dark',
  toastOk: brand700.hex,
  toastDanger: red600.hex,
  toastWarning: yellow700.hex,

  cellDateSelected: brand500.hex,

  errorColor: red500.hex,

  notebookStateDangerLight: red300.hex,
  notebookStateDangerHeavy: red100.hex,

  notebookStateWarningLight: orange300.hex,
  notebookStateWarningHeavy: orange100.hex,

  notebookStateOkLight: brand600.hex,
  notebookStateOkHeavy: brand100.hex,

  notebookStateDisabledLight: grey600.hex,
  notebookStateDisabledHeavy: grey100.hex,

  backgroundColor: purple900.hex,
  tintedBackgroundColor: grey700.hex,
  iconBackgroundColor: grey500.hex,
  offColor: grey600.hex,
  spoilerColor: offWhite.hex,

  highlightColor: purple800.rgb,
  strongHighlightColor: purple700.rgb,
  strongerHighlightColor: purple600.rgb,
  evenStrongerHighlightColor: purple500.rgb,

  weakerTextColor: grey300.hex,
  weakTextColor: grey200.hex,
  normalTextColor: grey100.hex,
  strongTextColor: white.hex,

  iconColorDark: offBlack.hex,

  // slash icons
  weakerSlashIconColor: blue100.hex,
  weakSlashIconColor: blue200.hex,
  strongSlashIconColor: blue500.hex,

  // dropline
  droplineColor: blue300.hex,

  errorBlockColor: red50.hex,
  errorBlockWarning: orange700.hex,
  errorBlockError: red700.hex,

  errorPageGradientEnd: teal800.hex,

  bubbleColor: teal200.hex,
  bubbleBackground: teal800.hex,

  mutationAnimationColor: yellow700.hex,

  currentTextColor: cssVar('normalTextColor'),

  variableHighlightColor: brand700.hex,
  variableHighlightTextColor: white.hex,

  magicNumberTextColor: brand200.hex,

  tableSelectionBackgroundColor: blue700.hex,
  tableFocusColor: blue500.hex,

  liveDataBackgroundColor: purple800.hex,
  liveDataTextColor: purple200.hex,

  liveDataIconStrokeColor: yellow500.hex,
  liveDataIconBgColor: yellow200.hex,
  liveDataIconDarkStrokeColor: yellow700.hex,
  liveDataIconAccentColor: yellow300.hex,

  importDataIconStrokeColor: orange500.hex,
  importDataIconBgColor: orange100.hex,
  importDataIconDarkStrokeColor: orange600.hex,
  importDataIconAccentColor: orange300.hex,
};
