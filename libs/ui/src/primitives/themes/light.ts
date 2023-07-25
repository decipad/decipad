import {
  blue100,
  blue200,
  blue300,
  blue400,
  blue50,
  blue500,
  blue600,
  blue700,
  brand100,
  brand200,
  brand300,
  brand400,
  brand500,
  brand600,
  brand700,
  grey100,
  grey200,
  grey300,
  grey400,
  grey50,
  grey500,
  grey600,
  grey700,
  offBlack,
  offWhite,
  orange100,
  orange200,
  orange300,
  orange400,
  orange50,
  orange500,
  orange600,
  orange700,
  purple100,
  purple200,
  purple300,
  purple400,
  purple50,
  purple500,
  purple700,
  red100,
  red200,
  red300,
  red400,
  red50,
  red500,
  red600,
  red700,
  teal100,
  teal200,
  teal300,
  teal50,
  teal500,
  teal600,
  teal700,
  teal800,
  white,
  yellow100,
  yellow200,
  yellow300,
  yellow400,
  yellow50,
  yellow500,
  yellow600,
  yellow700,
  yellow800,
} from '../color';
import { CssVariables } from '../CssVariables';

export const theme: CssVariables = {
  theme: 'light',

  textDisabled: grey400.hex,
  textSubdued: grey500.hex,
  textDefault: grey600.hex,
  textHeavy: grey700.hex,
  textTitle: offBlack.hex,

  backgroundMain: white.hex,
  backgroundSubdued: grey50.hex,
  backgroundDefault: grey100.hex,
  backgroundHeavy: grey200.hex,

  borderSubdued: grey200.hex,
  borderDefault: grey300.hex,

  themeTextSubdued: teal600.hex,
  themeTextDefault: teal800.hex,
  themeBackgroundSubdued: teal100.hex,
  themeBackgroundDefault: teal100.hex,
  themeBackgroundHeavy: teal200.hex,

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

  // Old ones down here

  // TODO: Remove
  spoilerColor: offBlack.hex,

  iconColorDark: offBlack.hex,
  iconColorLight: offWhite.hex,

  tooltipBackground: offBlack.hex,
  tooltipCodeBackground: grey300.hex,

  // used for other stuff, used to be slash commands
  weakerSlashIconColor: blue100.hex,
  weakSlashIconColor: blue200.hex,
  strongSlashIconColor: blue500.hex,

  // scrollbar color
  scrollbarColor: grey300.hex,

  // slash command default colors
  // overriden with setCssVar
  slashColorLight: grey200.hex,
  slashColorNormal: grey500.hex,
  slashColorHeavy: grey600.hex,

  slashColorOceanLight: blue100.hex,
  slashColorOceanNormal: blue200.hex,
  slashColorOceanHeavy: blue500.hex,

  slashColorMintLight: teal100.hex,
  slashColorMintNormal: teal200.hex,
  slashColorMintHeavy: teal500.hex,

  slashColorOrangeLight: orange100.hex,
  slashColorOrangeNormal: orange200.hex,
  slashColorOrangeHeavy: orange500.hex,

  slashColorWineLight: purple100.hex,
  slashColorWineNormal: purple200.hex,
  slashColorWineHeavy: purple500.hex,

  slashColorDaffodilLight: yellow200.hex,
  slashColorDaffodilNormal: yellow300.hex,
  slashColorDaffodilHeavy: yellow600.hex,

  // buttons
  buttonPrimaryText: white.hex,
  buttonPrimaryBackground: offBlack.hex,
  buttonPrimaryHover: grey600.hex,
  buttonPrimaryDisabledText: grey500.hex,
  buttonPrimaryDisabledBackground: offBlack.hex,

  buttonBrandText: offBlack.hex,
  buttonBrandBackground: brand500.hex,
  buttonBrandHover: brand300.hex,
  buttonBrandDisabledText: brand500.hex,
  buttonBrandDisabledBackground: brand200.hex,

  buttonSecondaryText: offBlack.hex,
  buttonSecondaryBackground: grey300.hex,
  buttonSecondaryHover: grey200.hex,
  buttonSecondaryDisabledText: grey500.hex,
  buttonSecondaryDisabledBackground: grey200.hex,

  // hover ui buttons
  buttonHoverBackground: grey200.hex,
  buttonHoverBackgroundHover: grey300.hex,

  errorBlockColor: orange700.hex,
  errorBlockWarning: orange50.hex,
  errorBlockInfo: grey100.hex,
  errorBlockAnnotationWarning: yellow100.hex,
  errorBlockError: red50.hex,

  errorPageGradientEnd: grey200.hex,

  mutationAnimationColor: yellow200.hex,

  currentTextColor: grey600.hex,

  linkNormalColor: blue700.hex,
  linkLighterColor: blue500.hex,
  linkNormalHoverColor: blue700.hex,
  linkDangerColor: red500.hex,
  linkDangerHoverColor: red700.hex,

  selectionColor: grey300.hex,

  bubbleColor: teal800.hex,
  bubbleBackground: teal200.hex,

  // usage of variables Foo
  variableHighlightColor: grey200.hex,
  variableHighlightTextColor: grey600.hex,

  // columns of tables Table1.Dogs
  bubbleColumnSelectedColor: blue500.hex,
  bubbleColumnColor: blue50.hex,
  bubbleColumnTextSelectedColor: blue50.hex,
  bubbleColumnTextColor: blue500.hex,

  // formula definitions x = f + 1
  bubbleFormulaColor: teal200.hex,
  bubbleFormulaTextColor: teal800.hex,

  // formula definitions in tables
  bubbleTableFormulaColor: grey100.hex,
  bubbleTableFormulaTextColor: grey500.hex,

  // variables definition x = 1
  bubbleBackgroundColor: teal600.hex,
  bubbleTextColor: white.hex,

  magicNumberTextColor: teal600.hex,

  // dropline
  droplineBgColor: blue100.hex,
  droplineColor: blue300.hex,
  droplineGreyColor: grey300.hex,

  tableSelectionBackgroundColor: blue50.hex,
  tableFocusColor: blue300.hex,
  tableFooterBackgroundColor: grey100.hex,

  tableLiveMakeHeaderButton: blue200.hex,
  tableLiveMakeHeaderButtonHover: blue300.hex,

  liveDataWeakBackgroundColor: yellow300.hex,
  liveDataBackgroundColor: yellow400.hex,
  liveDataTextColor: yellow800.hex,

  liveDataIconStrokeColor: yellow500.hex,
  liveDataIconBgColor: yellow200.hex,
  liveDataIconDarkStrokeColor: yellow700.hex,
  liveDataIconAccentColor: yellow300.hex,

  importDataIconStrokeColor: orange500.hex,
  importDataIconBgColor: orange100.hex,
  importDataIconDarkStrokeColor: orange600.hex,
  importDataIconAccentColor: orange300.hex,

  // AI UI
  aiTextColor: teal600.hex,
  aiPanelBorderColor: grey300.hex,
  aiBubbleBackgroundColor: teal50.hex,
  aiSendButtonStrokeColor: teal600.hex,
  aiSendButtonBgColor: teal100.hex,
  aiFetchButtonBgColor: teal600.hex,
  aiFetchButtonDisabledBgColor: grey100.hex,
  aiSendButtonDisabledStrokeColor: grey400.hex,
  aiInsertButtonColor: grey600.hex,
  aiInsertButtonBgColor: grey100.hex,

  editorWidth: '100vw',
};
