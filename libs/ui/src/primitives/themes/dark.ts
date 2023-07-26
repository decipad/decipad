import {
  blue100,
  blue200,
  blue500,
  blue600,
  blue700,
  blue900,
  brand100,
  brand300,
  brand700,
  dark100,
  dark200,
  dark300,
  dark400,
  dark500,
  dark600,
  dark700,
  grey200,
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
  purple300,
  purple500,
  purple600,
  purple800,
  purple900,
  red200,
  red50,
  red500,
  red700,
  teal100,
  teal200,
  teal500,
  teal700,
  teal800,
  white,
  yellow200,
  yellow300,
  yellow500,
  yellow600,
  yellow700,
} from '../color';
import { CssVariables } from '../CssVariables';

export const theme: CssVariables = {
  theme: 'dark',

  textDisabled: dark100.hex,
  textSubdued: dark200.hex,
  textDefault: dark300.hex,
  textHeavy: dark200.hex,
  textTitle: dark200.hex,

  backgroundMain: dark700.hex,
  backgroundSubdued: dark600.hex,
  backgroundDefault: dark600.hex,
  backgroundHeavy: dark700.hex,

  borderSubdued: dark500.hex,
  borderDefault: dark500.hex,

  iconBackground: dark600.hex,
  iconColorMain: dark700.hex,
  iconColorSubdued: dark600.hex,
  iconColorDefault: dark500.hex,
  iconColorHeavy: dark400.hex,

  themeTextSubdued: teal500.hex,
  themeTextDefault: teal200.hex,
  themeBackgroundSubdued: teal800.hex,
  themeBackgroundDefault: teal800.hex,
  themeBackgroundHeavy: teal700.hex,

  stateDangerBackground: red500.hex,
  stateDangerText: white.hex,
  stateDangerIconBackground: red200.hex,
  stateDangerIconOutline: red700.hex,

  stateWarningBackground: yellow600.hex,
  stateWarningText: offBlack.hex,
  stateWarningIconBackground: yellow200.hex,
  stateWarningIconOutline: yellow700.hex,

  stateOkBackground: brand300.hex,
  stateOkText: offBlack.hex,
  stateOkIconBackground: brand100.hex,
  stateOkIconOutline: brand700.hex,

  stateNeutralBackground: offBlack.hex,
  stateNeutralText: white.hex,
  stateNeutralIconBackground: grey200.hex,
  stateNeutralIconOutline: grey600.hex,

  iconBackgroundColor: grey500.hex,
  offColor: grey600.hex,
  spoilerColor: offWhite.hex,

  scrollbarColor: dark400.hex,

  iconColorDark: offBlack.hex,
  iconColorLight: offWhite.hex,

  tooltipBackground: dark300.hex,
  tooltipCodeBackground: offBlack.hex,

  // legacy slash command colours
  // used in other stuff for now
  weakerSlashIconColor: blue100.hex,
  weakSlashIconColor: blue200.hex,
  strongSlashIconColor: blue500.hex,

  // slash command default colors
  // overriden with setCssVar
  slashColorLight: dark600.hex,
  slashColorNormal: dark500.hex,
  slashColorHeavy: dark400.hex,

  buttonPrimaryText: dark700.hex,
  buttonPrimaryBackground: dark400.hex,
  buttonPrimaryHover: dark500.hex,
  buttonPrimaryDisabledText: dark700.hex,
  buttonPrimaryDisabledBackground: grey200.hex,

  buttonSecondaryText: offBlack.hex,
  buttonSecondaryBackground: dark400.hex,
  buttonSecondaryHover: dark500.hex,
  buttonSecondaryDisabledText: dark500.hex,
  buttonSecondaryDisabledBackground: dark600.hex,

  buttonBrandText: offBlack.hex,
  buttonBrandBackground: purple300.hex,
  buttonBrandHover: purple500.hex,
  buttonBrandDisabledText: purple300.hex,
  buttonBrandDisabledBackground: purple600.hex,

  buttonDangerLight: red700.hex,
  buttonDangerHeavy: red500.hex,

  // hover ui buttons
  buttonHoverBackground: dark600.hex,
  buttonHoverBackgroundHover: dark500.hex,

  errorBlockColor: red50.hex,
  errorBlockWarning: orange700.hex,
  errorBlockInfo: grey700.hex,
  errorBlockAnnotationWarning: yellow700.hex,
  errorBlockError: red700.hex,

  mutationAnimationColor: yellow700.hex,

  linkNormalColor: blue700.hex,
  linkLighterColor: blue500.hex,
  linkNormalHoverColor: blue700.hex,
  linkDangerColor: red500.hex,
  linkDangerHoverColor: red700.hex,

  selectionColor: blue700.hex,

  // dropline
  droplineBgColor: blue900.hex,
  droplineColor: blue600.hex,
  droplineGreyColor: purple600.hex,

  tableSelectionBackgroundColor: blue900.hex,
  tableFocusColor: blue600.hex,
  tableFooterBackgroundColor: grey700.hex,

  tableLiveMakeHeaderButton: blue700.hex,
  tableLiveMakeHeaderButtonHover: blue500.hex,

  liveDataWeakBackgroundColor: purple900.hex,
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

  // AI UI
  aiTextColor: teal500.hex,
  aiBubbleBackgroundColor: teal800.hex,
  aiSendButtonStrokeColor: teal100.hex,

  editorWidth: '100vw',
  aiSendButtonBgColor: '-moz-initial',
};
