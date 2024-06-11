import {
  ChartColorSchemeKeys,
  ChartColorSchemeKeysArr,
  OldPlotElement,
  PlotElement,
} from '@decipad/editor-types';

function maybeColorScheme(
  colorScheme: string | undefined
): PlotElement['colorScheme'] {
  if (ChartColorSchemeKeysArr.includes(colorScheme as ChartColorSchemeKeys)) {
    return colorScheme as ChartColorSchemeKeys;
  }

  return undefined;
}

function oldMarkTypeToNew(
  old: OldPlotElement['markType']
): PlotElement['markType'] {
  switch (old) {
    case 'circle':
    case 'square':
    case 'tick':
      throw new Error('What should we return here?');
    case 'bar':
    case 'arc':
    case 'line':
    case 'area':
    case 'point':
      return old;
  }

  throw new Error("unreachable");
}

export function migrateOldSpecToNew(old: OldPlotElement): PlotElement {
  const newSpec: PlotElement = {
    id: old.id,
    type: old.type,
    children: old.children,

    // TODO: what should these be?

    sourceVarName: '',
    markType: oldMarkTypeToNew(old.markType),
    colorScheme: maybeColorScheme(old.colorScheme),
    yColumnNames: old.yColumnName ? [old.yColumnName] : [],

    labelColumnName: undefined,
    sizeColumnName: undefined,

    orientation: 'horizontal',
    grid: false,
    startFromZero: false,
    groupByX: false,
    showDataLabel: false,
    barVariant: ''
    lineVariant,
    arcVariant,

    yColumnChartTypes: [],
  };

  return newSpec;
}
