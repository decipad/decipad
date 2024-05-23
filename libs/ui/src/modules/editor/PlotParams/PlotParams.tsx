/* eslint decipad/css-prop-named-variable: 0 */
import { css } from '@emotion/react';
import { Checkbox } from 'libs/ui/src/shared/atoms/Checkbox/Checkbox';
import { FC, useCallback, useEffect, useMemo, useState } from 'react';
import {
  BarChart,
  Brush,
  LineChart,
  List,
  Settings,
  Shapes,
  TableSmall,
} from '../../../icons';
import {
  colorSchemes,
  monochromeColorSchemes,
  multicolorColorSchemes,
} from '../../../primitives';
import {
  Divider,
  MenuItem,
  MenuList,
  Toggle,
  TriggerMenuItem,
} from '../../../shared';
import { hideOnPrint } from '../../../styles/editor-layout';
import { buttonStyles, iconStyles, wrapperContainerStyles } from './styles';
import {
  ChartStyleOption,
  ColorSchemeUniqueName,
  PlotParamsProps,
  SubMenuKey,
  markTypeIcons,
  markTypeNames,
  markTypes,
  scatterCharts,
} from './types';

function sortArrayWithNoneFirst(arr: string[]) {
  arr.sort();
  const noneIndex = arr.indexOf('None');
  if (noneIndex !== -1) {
    arr.splice(noneIndex, 1);
    arr.unshift('None');
  }
  return arr;
}

const optionsForChartStyle = (type: 'bar' | 'line'): ChartStyleOption[] => {
  return type === 'line'
    ? [
        {
          key: 'simple',
          type,
          label: 'Simple',
        },
        {
          key: 'area',
          type,
          label: 'Area',
        },
        { key: 'area100', type, label: 'Area 100%' },
      ]
    : [
        { key: 'grouped', type, label: 'Grouped' },
        { key: 'stacked', type, label: 'Stacked' },
        { key: 'stacked100', type, label: 'Stacked 100%' },
      ];
};

const getColorSchemePrettyName = (uniqueName: ColorSchemeUniqueName) => {
  const cs = colorSchemes[uniqueName];
  // When this function is called we cheat and coerce a string to `ColorSchemeUniqueName` so we
  // have to check whether cs exists even though the type system thinks it definitely should!
  return cs ? `${cs.category} ${cs.name}` : '';
};

type TablePickerProps = { resetChart: () => void } & Pick<
  PlotParamsProps,
  'sourceVarNameOptions' | 'sourceExprRefOptions' | 'setSourceVarName'
>;

const TablePicker = ({
  sourceVarNameOptions,
  sourceExprRefOptions,
  setSourceVarName,
  resetChart,
}: TablePickerProps) => {
  const hasOptsToRender =
    sourceVarNameOptions && sourceVarNameOptions.length > 0;
  return (
    <>
      <MenuItem
        key={'pick-a-table'}
        icon={<TableSmall />}
        onSelect={(ev) => {
          ev.preventDefault();
        }}
      >
        <div css={{ minWidth: '160px' }}>Pick a table</div>
      </MenuItem>
      <Divider />
      {!hasOptsToRender && (
        <MenuItem key={'no-options'} disabled>
          <div css={{ minWidth: '160px' }}>No available tables</div>
        </MenuItem>
      )}
      {sourceVarNameOptions.map((svn, index) => {
        return (
          <MenuItem
            key={svn}
            onSelect={() => {
              resetChart();
              setSourceVarName(sourceExprRefOptions?.[index] ?? svn);
            }}
          >
            <div css={{ minWidth: '160px' }}>{svn}</div>
          </MenuItem>
        );
      })}
    </>
  );
};

export const PlotParams = ({
  sourceVarName,
  sourceVarNameOptions,
  sourceExprRefOptions,
  columnNameOptions,
  setSourceVarName,
  markType,
  setMarkType,
  xColumnName,
  setXColumnName,
  yColumnName,
  setYColumnName,
  sizeColumnName,
  setSizeColumnName,
  colorColumnName,
  setColorColumnName,
  thetaColumnName,
  setThetaColumnName,
  colorScheme,
  setColorScheme,
  shape,
  setShape,
  y2ColumnName,
  setY2ColumnName,
  setOtherYColumnNames,
  otherColumnNames,
  orientation,
  setOrientation,
  grid,
  setGrid,
  startFromZero,
  setStartFromZero,
  lineVariant,
  setLineVariant,
  barVariant,
  setBarVariant,
  labelColumnName,
  setLabelColumnName,
}: PlotParamsProps): ReturnType<FC> => {
  const [open, setOpen] = useState<SubMenuKey | null>(null);

  const currentVariant = useMemo(() => {
    return markType === 'line' ? lineVariant : barVariant;
  }, [barVariant, lineVariant, markType]);

  const onChangeOpen = useCallback(
    (key: SubMenuKey) => (isOpen: boolean) => {
      // Have to check menu is definitely opening or this will be reset to the key when
      // the main menu closes and reopen the submenu!
      if (isOpen) {
        setOpen(key);
      }
    },
    [setOpen]
  );

  const [tempColorScheme, setTempColorScheme] = useState<string | undefined>(
    undefined
  );
  const [cachedColorScheme, setCachedColorScheme] = useState<
    string | undefined
  >(colorScheme);

  useEffect(() => {
    if (tempColorScheme) {
      setColorScheme(tempColorScheme);
    } else if (cachedColorScheme) {
      setColorScheme(cachedColorScheme);
    }
  }, [tempColorScheme, cachedColorScheme, setColorScheme, columnNameOptions]);

  const tableExpressionRefIndex = sourceExprRefOptions?.indexOf(sourceVarName);
  const tableVarName =
    tableExpressionRefIndex === undefined
      ? undefined
      : sourceVarNameOptions[tableExpressionRefIndex];

  useEffect(() => {
    // We can't set sensible defaults without these two, so we just return
    if (!tableVarName) return;
    if (columnNameOptions.length < 2) return;

    // Not used for everything, but doesn't hurt to set it anyway
    if (!colorScheme) {
      setColorScheme('multicolor_yellow');
    }

    // When a new chart is created, pick some sensible defaults once we kow what type of chart it's meant to be
    switch (markType) {
      case 'arc': {
        if (!colorColumnName) {
          setColorColumnName(columnNameOptions[0]);
        }
        if (!thetaColumnName) {
          setThetaColumnName(columnNameOptions[1]);
        }
        break;
      }
      case 'bar':
      case 'area':
      case 'point':
      case 'line': {
        if (!xColumnName) {
          setXColumnName(columnNameOptions[0]);
        }
        if (!yColumnName) {
          setYColumnName(columnNameOptions[1]);
        }

        if (!y2ColumnName && columnNameOptions.length > 2) {
          setY2ColumnName(columnNameOptions[2]);
        }
        break;
      }
    }
  }, [
    tableVarName,
    markType,
    colorColumnName,
    colorScheme,
    columnNameOptions,
    setColorColumnName,
    setColorScheme,
    setThetaColumnName,
    setXColumnName,
    setYColumnName,
    thetaColumnName,
    xColumnName,
    yColumnName,
    setY2ColumnName,
    y2ColumnName,
    barVariant,
    setBarVariant,
    lineVariant,
    setLineVariant,
  ]);

  const onToggleValue = (columnName: string) => {
    if (otherColumnNames.includes(columnName)) {
      setOtherYColumnNames(
        otherColumnNames.filter((name) => name !== columnName)
      );
    } else {
      setOtherYColumnNames([...otherColumnNames, columnName]);
    }
  };

  const onToggleOrientation = () => {
    setOrientation(orientation === 'horizontal' ? 'vertical' : 'horizontal');
  };

  const onToggleGrid = () => {
    setGrid(!grid);
  };

  const onToggleStartFromZero = () => {
    setStartFromZero(!startFromZero);
  };

  const resetChart = useCallback(() => {
    setXColumnName('');
    setYColumnName('');
    setY2ColumnName('');
    setLabelColumnName('');
    setOtherYColumnNames([]);
    setBarVariant('grouped');
    setLineVariant('simple');
    setOrientation('horizontal');
    setGrid(true);
    setStartFromZero(false);
  }, [
    setBarVariant,
    setGrid,
    setLabelColumnName,
    setLineVariant,
    setOrientation,
    setOtherYColumnNames,
    setStartFromZero,
    setXColumnName,
    setY2ColumnName,
    setYColumnName,
  ]);

  return (
    <div css={[wrapperContainerStyles, hideOnPrint]}>
      <MenuList
        root
        dropdown
        onChangeOpen={(isOpen) => {
          if (!isOpen) {
            setOpen(null);
          }
        }}
        styles={css({ width: '290px' })}
        dataTestid="chart-settings-menu"
        trigger={
          <button css={buttonStyles} data-testid="chart-settings-button">
            <span css={iconStyles}>{<Settings />}</span>
          </button>
        }
      >
        {!tableVarName ? (
          <TablePicker
            sourceVarNameOptions={sourceVarNameOptions}
            sourceExprRefOptions={sourceExprRefOptions}
            setSourceVarName={setSourceVarName}
            resetChart={resetChart}
          />
        ) : (
          <>
            <MenuList
              key="source-table"
              open={open === 'source-table'}
              onChangeOpen={onChangeOpen('source-table')}
              itemTrigger={
                <TriggerMenuItem
                  icon={<TableSmall />}
                  selectedPreview={tableVarName?.toString()}
                >
                  Source table
                </TriggerMenuItem>
              }
            >
              {sourceVarNameOptions.map((svn, index) => {
                return (
                  <MenuItem
                    key={svn}
                    selected={sourceExprRefOptions?.[index] === sourceVarName}
                    onSelect={() => {
                      resetChart();
                      setSourceVarName(sourceExprRefOptions?.[index] ?? svn);
                    }}
                  >
                    <div css={{ minWidth: '160px' }}>{svn}</div>
                  </MenuItem>
                );
              })}
            </MenuList>
            <MenuList
              key="chart-type"
              open={open === 'chart-type'}
              onChangeOpen={onChangeOpen('chart-type')}
              itemTrigger={
                <TriggerMenuItem
                  icon={<BarChart />}
                  selectedPreview={markTypeNames[markType]}
                >
                  Chart type
                </TriggerMenuItem>
              }
            >
              {markTypes.map((mark) => {
                const type = scatterCharts.includes(mark) ? 'point' : mark;

                return (
                  <MenuItem
                    key={type}
                    selected={markType === mark}
                    onSelect={() => setMarkType(type)}
                    icon={markTypeIcons[mark]}
                    data-testid={`chart__settings__chart-type__${mark}`}
                  >
                    <div css={{ minWidth: '160px' }}>{markTypeNames[mark]}</div>
                  </MenuItem>
                );
              })}
            </MenuList>

            <MenuList
              key="color-scheme"
              open={open?.startsWith('color-scheme')}
              onChangeOpen={onChangeOpen('color-scheme')}
              itemTrigger={
                <TriggerMenuItem
                  icon={<Brush />}
                  selectedPreview={getColorSchemePrettyName(
                    colorScheme as keyof typeof colorSchemes
                  )}
                >
                  Color scheme
                </TriggerMenuItem>
              }
            >
              <MenuList
                key="monochrome-color-scheme"
                open={open === 'color-scheme_monochrome'}
                onChangeOpen={onChangeOpen('color-scheme_monochrome')}
                itemTrigger={
                  <TriggerMenuItem icon={<Brush />}>Monochrome</TriggerMenuItem>
                }
              >
                {monochromeColorSchemes.map(([uniqueName, cs]) => (
                  <MenuItem
                    key={uniqueName}
                    selected={uniqueName === colorScheme}
                    onSelect={() => {
                      setColorScheme(uniqueName);
                      setCachedColorScheme(uniqueName);
                    }}
                    onMouseEnter={() => {
                      setTempColorScheme(uniqueName);
                    }}
                    onMouseLeave={() => {
                      setTempColorScheme(undefined);
                    }}
                  >
                    <div css={{ minWidth: '160px' }}>{cs.name}</div>
                  </MenuItem>
                ))}
              </MenuList>
              <MenuList
                key="multicolor-color-scheme"
                open={open === 'color-scheme_multicolor'}
                onChangeOpen={onChangeOpen('color-scheme_multicolor')}
                itemTrigger={
                  <TriggerMenuItem icon={<Brush />}>Multicolor</TriggerMenuItem>
                }
              >
                {multicolorColorSchemes.map(([uniqueName, cs]) => (
                  <MenuItem
                    key={uniqueName}
                    selected={uniqueName === colorScheme}
                    onSelect={() => {
                      setColorScheme(uniqueName);
                      setCachedColorScheme(uniqueName);
                    }}
                    onMouseEnter={() => {
                      setTempColorScheme(uniqueName);
                    }}
                    onMouseLeave={() => {
                      setTempColorScheme(undefined);
                    }}
                  >
                    <div css={{ minWidth: '160px' }}>{cs.name}</div>
                  </MenuItem>
                ))}
              </MenuList>
            </MenuList>

            {markType === 'arc' && (
              <>
                <MenuList
                  key="colors"
                  open={open === 'colors'}
                  onChangeOpen={onChangeOpen('colors')}
                  itemTrigger={
                    <TriggerMenuItem
                      icon={<List />}
                      selectedPreview={colorColumnName}
                    >
                      Colors
                    </TriggerMenuItem>
                  }
                >
                  {columnNameOptions.map((columnNameOption) => {
                    return (
                      <MenuItem
                        key={columnNameOption}
                        selected={colorColumnName === columnNameOption}
                        onSelect={() => setColorColumnName(columnNameOption)}
                      >
                        <div css={{ minWidth: '160px' }}>
                          {columnNameOption}
                        </div>
                      </MenuItem>
                    );
                  })}
                </MenuList>
                <MenuList
                  key="slice-size"
                  open={open === 'slice-size'}
                  onChangeOpen={onChangeOpen('slice-size')}
                  itemTrigger={
                    <TriggerMenuItem
                      icon={<List />}
                      selectedPreview={thetaColumnName}
                    >
                      Slice size
                    </TriggerMenuItem>
                  }
                >
                  {columnNameOptions.map((columnNameOption) => (
                    <MenuItem
                      key={columnNameOption}
                      selected={thetaColumnName === columnNameOption}
                      onSelect={() => setThetaColumnName(columnNameOption)}
                    >
                      <div css={{ minWidth: '160px' }}>{columnNameOption}</div>
                    </MenuItem>
                  ))}
                </MenuList>
              </>
            )}
            {(markType === 'line' ||
              markType === 'bar' ||
              markType === 'area') && (
              <>
                <MenuList
                  key="label"
                  open={open === 'label'}
                  onChangeOpen={onChangeOpen('label')}
                  itemTrigger={
                    <TriggerMenuItem
                      icon={<List />}
                      selectedPreview={xColumnName}
                    >
                      Label
                    </TriggerMenuItem>
                  }
                >
                  {columnNameOptions.map((columnNameOption) => (
                    <MenuItem
                      key={columnNameOption}
                      onSelect={() => setXColumnName(columnNameOption)}
                      data-testid={`chart__settings__label__${columnNameOption}`}
                    >
                      <div css={{ minWidth: '160px' }}>{columnNameOption}</div>
                    </MenuItem>
                  ))}
                </MenuList>
                <MenuList
                  key="value"
                  open={open === 'value'}
                  onChangeOpen={onChangeOpen('value')}
                  itemTrigger={
                    <TriggerMenuItem
                      icon={<List />}
                      selectedPreview={yColumnName}
                    >
                      Value
                    </TriggerMenuItem>
                  }
                >
                  {columnNameOptions.map((columnNameOption) => (
                    <MenuItem
                      key={columnNameOption}
                      onSelect={() => setYColumnName(columnNameOption)}
                      data-testid={`chart__settings__value__${columnNameOption}`}
                    >
                      <div css={{ minWidth: '160px' }}>{columnNameOption}</div>
                    </MenuItem>
                  ))}
                </MenuList>

                <MenuList
                  key="addvalue"
                  open={open === 'addvalue'}
                  onChangeOpen={onChangeOpen('addvalue')}
                  itemTrigger={
                    <TriggerMenuItem icon={<List />}>
                      More Values
                    </TriggerMenuItem>
                  }
                >
                  {sortArrayWithNoneFirst(
                    columnNameOptions.filter(
                      (columnNameOption) => columnNameOption !== yColumnName
                    )
                  ).map((columnNameOption) => (
                    <MenuItem
                      key={columnNameOption}
                      icon={
                        <Checkbox
                          checked={otherColumnNames.includes(columnNameOption)}
                        />
                      }
                      onSelect={(e) => {
                        e.preventDefault();
                        onToggleValue(columnNameOption);
                      }}
                      data-testid={`chart__settings__set_by__${columnNameOption}`}
                    >
                      <div css={{ minWidth: '160px' }}>{columnNameOption}</div>
                    </MenuItem>
                  ))}
                </MenuList>
              </>
            )}
            {scatterCharts.includes(markType) && (
              <>
                <MenuList
                  key="label"
                  open={open === 'label'}
                  onChangeOpen={onChangeOpen('label')}
                  itemTrigger={
                    <TriggerMenuItem
                      icon={<List />}
                      selectedPreview={xColumnName}
                    >
                      Value 𝑥
                    </TriggerMenuItem>
                  }
                >
                  {columnNameOptions.map((columnNameOption) => (
                    <MenuItem
                      key={columnNameOption}
                      onSelect={() => setXColumnName(columnNameOption)}
                      data-testid={`chart__settings__label__${columnNameOption}`}
                    >
                      <div css={{ minWidth: '160px' }}>{columnNameOption}</div>
                    </MenuItem>
                  ))}
                </MenuList>
                <MenuList
                  key="value"
                  open={open === 'value'}
                  onChangeOpen={onChangeOpen('value')}
                  itemTrigger={
                    <TriggerMenuItem
                      icon={<List />}
                      selectedPreview={yColumnName}
                    >
                      Value 𝑦
                    </TriggerMenuItem>
                  }
                >
                  {columnNameOptions.map((columnNameOption) => (
                    <MenuItem
                      key={columnNameOption}
                      onSelect={() => setYColumnName(columnNameOption)}
                      data-testid={`chart__settings__value__${columnNameOption}`}
                    >
                      <div css={{ minWidth: '160px' }}>{columnNameOption}</div>
                    </MenuItem>
                  ))}
                </MenuList>
                <MenuList
                  key="scatterlabel"
                  open={open === 'scatterlabel'}
                  onChangeOpen={onChangeOpen('scatterlabel')}
                  itemTrigger={
                    <TriggerMenuItem
                      icon={<List />}
                      selectedPreview={labelColumnName}
                    >
                      Tooltip Label
                    </TriggerMenuItem>
                  }
                >
                  <MenuItem
                    key={'label-none'}
                    onSelect={() => setLabelColumnName('')}
                    data-testid={`chart__settings__scatter_label__set_none`}
                  >
                    <div css={{ minWidth: '160px' }}>None</div>
                  </MenuItem>
                  {columnNameOptions.map((columnNameOption) => (
                    <MenuItem
                      key={columnNameOption}
                      onSelect={() => setLabelColumnName(columnNameOption)}
                      data-testid={`chart__settings__scatter_label__${columnNameOption}`}
                    >
                      <div css={{ minWidth: '160px' }}>{columnNameOption}</div>
                    </MenuItem>
                  ))}
                </MenuList>
              </>
            )}

            <Divider />
            {scatterCharts.includes(markType) && (
              <>
                <MenuList
                  key="shape"
                  open={open === 'shape'}
                  onChangeOpen={onChangeOpen('shape')}
                  itemTrigger={
                    <TriggerMenuItem icon={<Shapes />} selectedPreview={shape}>
                      Shape
                    </TriggerMenuItem>
                  }
                >
                  {scatterCharts.map((s) => {
                    return (
                      <MenuItem
                        key={s}
                        selected={shape === s}
                        onSelect={() => {
                          setShape(s);
                        }}
                      >
                        <div css={{ minWidth: '160px' }}>
                          {s === 'point'
                            ? 'Cross'
                            : s === 'circle'
                            ? 'Circle'
                            : s === 'square'
                            ? 'Square'
                            : s === 'tick'
                            ? 'Wye'
                            : 'error'}
                        </div>
                      </MenuItem>
                    );
                  })}
                </MenuList>
                <MenuList
                  key="point-size"
                  open={open === 'point-size'}
                  onChangeOpen={onChangeOpen('point-size')}
                  itemTrigger={
                    <TriggerMenuItem
                      icon={<List />}
                      selectedPreview={sizeColumnName}
                    >
                      Point size
                    </TriggerMenuItem>
                  }
                >
                  <MenuItem key="" onSelect={() => setSizeColumnName('')}>
                    <div
                      css={{
                        minWidth: '160px',
                      }}
                    >
                      None
                    </div>
                  </MenuItem>
                  {columnNameOptions.map((columnNameOption) => (
                    <MenuItem
                      key={columnNameOption}
                      onSelect={() => setSizeColumnName(columnNameOption)}
                    >
                      <div css={{ minWidth: '160px' }}>{columnNameOption}</div>
                    </MenuItem>
                  ))}
                </MenuList>
              </>
            )}
            {(markType === 'line' || markType === 'bar') && (
              <MenuList
                key="chart-variant"
                open={open === 'chart-variant'}
                onChangeOpen={onChangeOpen('chart-variant')}
                itemTrigger={
                  <TriggerMenuItem
                    icon={markType === 'line' ? <LineChart /> : <BarChart />}
                  >
                    Chart Style
                  </TriggerMenuItem>
                }
              >
                {optionsForChartStyle(markType).map((opts, i) => (
                  <MenuItem
                    key={`chart-${opts.key}-${i}`}
                    icon={<Checkbox checked={currentVariant === opts.key} />}
                    onSelect={(e) => {
                      if (markType === 'line' && opts.type === 'line') {
                        setLineVariant(opts.key);
                      } else if (markType === 'bar' && opts.type === 'bar') {
                        setBarVariant(opts.key);
                      }
                      e.preventDefault();
                    }}
                    data-testid={`chart__settings__set_by__${opts.key}`}
                  >
                    <div css={{ minWidth: '160px' }}>{opts.label}</div>
                  </MenuItem>
                ))}
              </MenuList>
            )}
            <MenuItem
              key={'flip-chart'}
              icon={<Settings />}
              onSelect={(e) => e.preventDefault()}
              data-testid={`chart__settings__transpose`}
            >
              <div
                css={css({
                  display: 'flex',
                  gap: 10,
                  justifyContent: 'space-between',
                })}
              >
                <div css={{ minWidth: '160px' }}>Vertical</div>
                <div>
                  <Toggle
                    variant="small-toggle"
                    active={orientation === 'vertical'}
                    onChange={onToggleOrientation}
                  />
                </div>
              </div>
            </MenuItem>
            <MenuItem
              key={'start-from-zero'}
              icon={<Settings />}
              onSelect={(e) => e.preventDefault()}
              data-testid={`chart__settings__startfromzero`}
            >
              <div
                css={css({
                  display: 'flex',
                  gap: 10,
                  justifyContent: 'space-between',
                })}
              >
                <div css={{ minWidth: '160px' }}>Start from zero</div>
                <div>
                  <Toggle
                    variant="small-toggle"
                    active={startFromZero}
                    onChange={onToggleStartFromZero}
                  />
                </div>
              </div>
            </MenuItem>
            <MenuItem
              key={'grid-option'}
              icon={<Settings />}
              onSelect={(e) => e.preventDefault()}
              data-testid={`chart__settings__grid`}
            >
              <div
                css={css({
                  display: 'flex',
                  gap: 10,
                  justifyContent: 'space-between',
                })}
              >
                <div css={{ minWidth: '160px' }}>Grid lines</div>
                <div>
                  <Toggle
                    variant="small-toggle"
                    active={grid}
                    onChange={onToggleGrid}
                  />
                </div>
              </div>
            </MenuItem>
          </>
        )}
      </MenuList>
    </div>
  );
};
