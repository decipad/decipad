/* eslint decipad/css-prop-named-variable: 0 */
import { PlotDefaultColorScheme, markTypes } from '@decipad/editor-types';
import { css } from '@emotion/react';
import { Checkbox } from 'libs/ui/src/shared/atoms/Checkbox/Checkbox';
import { getTypeIcon } from 'libs/ui/src/utils';
import { FC, useCallback, useEffect, useMemo, useState } from 'react';
import {
  Add,
  BarChart,
  Brush,
  Hashtag,
  List,
  Settings,
  TableSmall,
  Trash,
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
  scatterCharts,
} from './types';

const optionsForChartStyle = (
  type: 'bar' | 'line' | 'arc'
): ChartStyleOption[] => {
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
    : type === 'arc'
    ? [
        { key: 'simple', type, label: 'Simple' },
        { key: 'donut', type, label: 'Donut' },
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
  columnTypeOptions,
  setSourceVarName,
  markType,
  setMarkType,
  xColumnName,
  setXColumnName,
  yColumnName,
  setYColumnName,
  sizeColumnName,
  setSizeColumnName,
  colorScheme,
  setColorScheme,
  y2ColumnName,
  setY2ColumnName,
  setOtherYColumnNames,
  otherColumnNames,
  orientation,
  setOrientation,
  grid,
  setGrid,
  showDataLabel,
  setShowDataLabel,
  startFromZero,
  setStartFromZero,
  lineVariant,
  setLineVariant,
  arcVariant,
  setArcVariant,
  barVariant,
  setBarVariant,
  labelColumnName,
  setLabelColumnName,
}: PlotParamsProps): ReturnType<FC> => {
  const [open, setOpen] = useState<SubMenuKey | null>(null);

  const currentVariant = useMemo(() => {
    return markType === 'line'
      ? lineVariant
      : markType === 'bar'
      ? barVariant
      : arcVariant;
  }, [barVariant, lineVariant, markType, arcVariant]);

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
      setColorScheme(PlotDefaultColorScheme);
    }

    // When a new chart is created, pick some sensible defaults once we kow what type of chart it's meant to be
    switch (markType) {
      case 'arc':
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
    colorScheme,
    columnNameOptions,
    markType,
    setColorScheme,
    setXColumnName,
    setY2ColumnName,
    setYColumnName,
    tableVarName,
    xColumnName,
    y2ColumnName,
    yColumnName,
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

  const onChangeYValue = (newY: string) => {
    setYColumnName(newY);
    setOtherYColumnNames([]);
  };

  const onChangeXValue = (newX: string) => {
    setXColumnName(newX);
    setOtherYColumnNames([]);
  };

  const onToggleOrientation = () => {
    setOrientation(orientation === 'horizontal' ? 'vertical' : 'horizontal');
  };

  const onToggleGrid = () => {
    setGrid(!grid);
  };

  const onToggleDataLabels = () => {
    setShowDataLabel(!showDataLabel);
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
    setArcVariant('simple');
    setOrientation('horizontal');
    setGrid(true);
    setStartFromZero(true);
    setShowDataLabel(false);
  }, [
    setArcVariant,
    setBarVariant,
    setGrid,
    setLabelColumnName,
    setLineVariant,
    setOrientation,
    setOtherYColumnNames,
    setShowDataLabel,
    setStartFromZero,
    setXColumnName,
    setY2ColumnName,
    setYColumnName,
  ]);

  const availableColumns = useMemo(
    () =>
      columnNameOptions.filter(
        (columnNameOption) =>
          columnNameOption !== yColumnName &&
          columnNameOption !== xColumnName &&
          !otherColumnNames.includes(columnNameOption)
      ),
    [columnNameOptions, otherColumnNames, xColumnName, yColumnName]
  );
  const hasColumnsAvailable = useMemo(
    () => availableColumns.length !== 0,
    [availableColumns.length]
  );

  const renderColumnOptions = useCallback(
    ({
      onChange,
      testIdPrefix,
      preventDefault = false,
      filterAlreadyChoseColumns = false,
    }: {
      onChange: (newValue: string) => void;
      testIdPrefix: string;
      preventDefault?: boolean;
      filterAlreadyChoseColumns?: boolean;
    }) => {
      return (
        filterAlreadyChoseColumns ? availableColumns : columnNameOptions
      ).map((columnNameOption, i) => {
        const TypeIcon = getTypeIcon(columnTypeOptions[i]);
        return (
          <MenuItem
            key={columnNameOption}
            icon={<TypeIcon />}
            onSelect={(ev) => {
              if (preventDefault) {
                ev.preventDefault();
              }
              onChange(columnNameOption);
            }}
            data-testid={`${testIdPrefix}__${columnNameOption}`}
          >
            <div css={{ minWidth: '160px' }}>{columnNameOption}</div>
          </MenuItem>
        );
      });
    },
    [availableColumns, columnNameOptions, columnTypeOptions]
  );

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

            {(markType === 'line' ||
              markType === 'bar' ||
              markType === 'area' ||
              markType === 'arc') && (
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
                  {renderColumnOptions({
                    onChange: onChangeXValue,
                    testIdPrefix: 'chart__settings__xcolumn',
                  })}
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
                  {renderColumnOptions({
                    onChange: onChangeYValue,
                    testIdPrefix: 'chart__settings__ycolumn',
                  })}
                </MenuList>
              </>
            )}
            {otherColumnNames.map((columnNameOption) => (
              <MenuItem
                key={columnNameOption}
                onSelect={(ev) => {
                  ev.preventDefault();
                  onToggleValue(columnNameOption);
                }}
                icon={<List />}
                data-testid={`chart__settings__remove_value__${columnNameOption}`}
              >
                <div
                  css={css({
                    display: 'flex',
                    gap: 10,
                    justifyContent: 'space-between',
                  })}
                >
                  <div css={{ minWidth: '160px' }}>{columnNameOption}</div>
                  <div css={{ height: 16, width: 16 }}>
                    <Trash />
                  </div>
                </div>
              </MenuItem>
            ))}
            {markType !== 'arc' && hasColumnsAvailable && (
              <MenuList
                key="addvalue"
                open={open === 'addvalue'}
                onChangeOpen={onChangeOpen('addvalue')}
                itemTrigger={
                  <TriggerMenuItem icon={<Add />}>Add Value</TriggerMenuItem>
                }
              >
                {renderColumnOptions({
                  preventDefault: true,
                  filterAlreadyChoseColumns: true,
                  onChange: onToggleValue,
                  testIdPrefix: 'chart__settings__add_moar',
                })}
              </MenuList>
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
            )}
            {(markType === 'line' ||
              markType === 'bar' ||
              markType === 'arc') && (
              <>
                <MenuList
                  key="chart-variant"
                  open={open === 'chart-variant'}
                  onChangeOpen={onChangeOpen('chart-variant')}
                  itemTrigger={
                    <TriggerMenuItem icon={<Brush />}>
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
                        } else if (markType === 'arc' && opts.type === 'arc') {
                          setArcVariant(opts.key);
                        }
                        e.preventDefault();
                      }}
                      data-testid={`chart__settings__set_by__${opts.key}`}
                    >
                      <div css={{ minWidth: '160px' }}>{opts.label}</div>
                    </MenuItem>
                  ))}
                </MenuList>
                <MenuItem
                  key={'show-data-labels'}
                  icon={<Hashtag />}
                  onSelect={(e) => e.preventDefault()}
                  data-testid={`chart__settings__show-data-labels`}
                >
                  <div
                    css={css({
                      display: 'flex',
                      gap: 10,
                      justifyContent: 'space-between',
                    })}
                  >
                    <div css={{ minWidth: '160px' }}>Show data labels</div>
                    <div>
                      <Toggle
                        variant="small-toggle"
                        active={showDataLabel}
                        onChange={onToggleDataLabels}
                      />
                    </div>
                  </div>
                </MenuItem>
              </>
            )}

            {(markType === 'line' ||
              markType === 'bar' ||
              scatterCharts.includes(markType)) && (
              <>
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
          </>
        )}
      </MenuList>
    </div>
  );
};
