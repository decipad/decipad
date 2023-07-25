import { Property } from 'csstype';

export interface CssVariables {
  // Enum for current theme
  readonly theme: 'light' | 'dark';

  // Style modifications
  readonly textDisabled: Property.Color;
  readonly textSubdued: Property.Color;
  readonly textDefault: Property.Color;
  readonly textHeavy: Property.Color;
  readonly textTitle: Property.Color;

  readonly backgroundMain: Property.Color;
  readonly backgroundSubdued: Property.Color;
  readonly backgroundDefault: Property.Color;
  readonly backgroundHeavy: Property.Color;

  readonly borderSubdued: Property.Color;
  readonly borderDefault: Property.Color;

  readonly themeTextSubdued: Property.Color;
  readonly themeTextDefault: Property.Color;
  readonly themeBackgroundSubdued: Property.Color;
  readonly themeBackgroundDefault: Property.Color;
  readonly themeBackgroundHeavy: Property.Color;

  readonly stateDangerBackground: Property.Color;
  readonly stateDangerText: Property.Color;
  readonly stateDangerIconBackground: Property.Color;
  readonly stateDangerIconOutline: Property.Color;

  readonly stateWarningBackground: Property.Color;
  readonly stateWarningText: Property.Color;
  readonly stateWarningIconBackground: Property.Color;
  readonly stateWarningIconOutline: Property.Color;

  readonly stateOkBackground: Property.Color;
  readonly stateOkText: Property.Color;
  readonly stateOkIconBackground: Property.Color;
  readonly stateOkIconOutline: Property.Color;

  readonly stateNeutralBackground: Property.Color;
  readonly stateNeutralText: Property.Color;
  readonly stateNeutralIconBackground: Property.Color;
  readonly stateNeutralIconOutline: Property.Color;

  //
  // Tables
  //
  readonly tableFocusColor: Property.Color;
  readonly tableSelectionBackgroundColor: Property.Color;
  readonly liveDataWeakBackgroundColor: Property.Color;
  readonly liveDataBackgroundColor: Property.Color;
  readonly liveDataTextColor: Property.Color;
  readonly tableFooterBackgroundColor: Property.Color;

  //
  // Live Data Icons
  //
  readonly liveDataIconStrokeColor: Property.Color;
  readonly liveDataIconAccentColor: Property.Color;
  readonly liveDataIconDarkStrokeColor: Property.Color;
  readonly liveDataIconBgColor: Property.Color;

  readonly importDataIconStrokeColor: Property.Color;
  readonly importDataIconAccentColor: Property.Color;
  readonly importDataIconDarkStrokeColor: Property.Color;
  readonly importDataIconBgColor: Property.Color;

  //
  // AI UI
  //
  readonly aiTextColor: Property.Color;
  readonly aiBubbleBackgroundColor: Property.Color;
  readonly aiSendButtonStrokeColor: Property.Color;
  readonly aiSendButtonBgColor: Property.Color;

  //
  // Drag&Drop: Dropline
  //
  readonly droplineBgColor: Property.Color;
  readonly droplineColor: Property.Color;
  readonly droplineGreyColor: Property.Color;

  //
  // Icons
  //
  readonly weakerSlashIconColor: Property.Color;
  readonly weakSlashIconColor: Property.Color;
  readonly strongSlashIconColor: Property.Color;

  readonly slashColorLight: Property.Color;
  readonly slashColorNormal: Property.Color;
  readonly slashColorHeavy: Property.Color;

  readonly slashColorOceanLight: Property.Color;
  readonly slashColorOceanNormal: Property.Color;
  readonly slashColorOceanHeavy: Property.Color;

  readonly slashColorMintLight: Property.Color;
  readonly slashColorMintNormal: Property.Color;
  readonly slashColorMintHeavy: Property.Color;

  readonly slashColorOrangeLight: Property.Color;
  readonly slashColorOrangeNormal: Property.Color;
  readonly slashColorOrangeHeavy: Property.Color;

  readonly slashColorWineLight: Property.Color;
  readonly slashColorWineNormal: Property.Color;
  readonly slashColorWineHeavy: Property.Color;

  readonly slashColorDaffodilLight: Property.Color;
  readonly slashColorDaffodilNormal: Property.Color;
  readonly slashColorDaffodilHeavy: Property.Color;

  readonly iconBackgroundColor: Property.Color;
  readonly iconColorDark: Property.Color;
  readonly iconColorLight: Property.Color;
  readonly tooltipBackground: Property.Color;
  readonly tooltipCodeBackground: Property.Color;

  //
  // Buttons
  //
  readonly buttonPrimaryText: Property.Color;
  readonly buttonPrimaryBackground: Property.Color;
  readonly buttonPrimaryHover: Property.Color;
  readonly buttonPrimaryDisabledText: Property.Color;
  readonly buttonPrimaryDisabledBackground: Property.Color;

  readonly buttonSecondaryText: Property.Color;
  readonly buttonSecondaryBackground: Property.Color;
  readonly buttonSecondaryHover: Property.Color;
  readonly buttonSecondaryDisabledText: Property.Color;
  readonly buttonSecondaryDisabledBackground: Property.Color;

  readonly buttonBrandText: Property.Color;
  readonly buttonBrandBackground: Property.Color;
  readonly buttonBrandHover: Property.Color;
  readonly buttonBrandDisabledText: Property.Color;
  readonly buttonBrandDisabledBackground: Property.Color;

  readonly buttonDangerLight: Property.Color;
  readonly buttonDangerHeavy: Property.Color;

  readonly scrollbarColor: Property.Color;

  //
  // Numbers & Bubbles
  //
  readonly magicNumberTextColor: Property.Color;
  readonly bubbleColor: Property.Color;
  readonly bubbleBackground: Property.Color;
  readonly variableHighlightTextColor: Property.Color;
  readonly variableHighlightColor: Property.Color;

  readonly bubbleColumnSelectedColor: Property.Color;
  readonly bubbleColumnTextSelectedColor: Property.Color;
  readonly bubbleColumnColor: Property.Color;
  readonly bubbleBackgroundColor: Property.Color;
  readonly bubbleTableFormulaColor: Property.Color;
  readonly bubbleFormulaColor: Property.Color;
  readonly bubbleTextColor: Property.Color;
  readonly bubbleColumnTextColor: Property.Color;
  readonly bubbleFormulaTextColor: Property.Color;
  readonly bubbleTableFormulaTextColor: Property.Color;

  readonly errorBlockColor: Property.Color;
  readonly errorBlockWarning: Property.Color;
  readonly errorBlockInfo: Property.Color;
  readonly errorBlockAnnotationWarning: Property.Color;
  readonly errorBlockError: Property.Color;
  readonly errorPageGradientEnd: Property.Color;

  //
  // UI
  //
  readonly selectionColor: Property.Color;

  readonly mutationAnimationColor: Property.Color;
  readonly offColor: Property.Color;
  readonly spoilerColor: Property.Color;
  readonly tableLiveMakeHeaderButton: Property.Color;
  readonly tableLiveMakeHeaderButtonHover: Property.Color;

  //
  // Hover UI Buttons
  //
  readonly buttonHoverBackground: Property.Color;
  readonly buttonHoverBackgroundHover: Property.Color;

  readonly linkNormalColor: Property.Color;
  readonly linkNormalHoverColor: Property.Color;
  readonly linkLighterColor: Property.Color;
  readonly linkDangerColor: Property.Color;
  readonly linkDangerHoverColor: Property.Color;

  readonly editorWidth: string;
}
