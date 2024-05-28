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
import { TablePicker } from './TablePicker';
import {
  getColorSchemePrettyName,
  getInitialAxes,
  optionsForChartStyle,
} from './helpers';
import {
  buttonStyles,
  constMenuMinWidth,
  iconSizeForPlotParams,
  iconStyles,
  menuItemWithIconOnEnd,
  plotParamsWrapperStyles,
} from './styles';
import {
  PlotParamsProps,
  SubMenuKey,
  markTypeIcons,
  markTypeNames,
  scatterCharts,
} from './types';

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
      case 'line':
        const { initialX, initialY } = getInitialAxes(
          columnNameOptions,
          columnTypeOptions
        );
        if (!xColumnName) {
          setXColumnName(initialX);
        }
        if (!yColumnName) {
          setYColumnName(initialY);
        }

        break;
    }
  }, [
    colorScheme,
    columnNameOptions,
    columnTypeOptions,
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
            <div css={constMenuMinWidth}>{columnNameOption}</div>
          </MenuItem>
        );
      });
    },
    [availableColumns, columnNameOptions, columnTypeOptions]
  );

  return (
    <div css={plotParamsWrapperStyles}>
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
                    <div css={constMenuMinWidth}>{svn}</div>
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
                    <div css={constMenuMinWidth}>{markTypeNames[mark]}</div>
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
                    <div css={constMenuMinWidth}>{cs.name}</div>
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
                    <div css={constMenuMinWidth}>{cs.name}</div>
                  </MenuItem>
                ))}
              </MenuList>
            </MenuList>

            <MenuList
              key="label"
              open={open === 'label'}
              onChangeOpen={onChangeOpen('label')}
              itemTrigger={
                <TriggerMenuItem icon={<List />} selectedPreview={xColumnName}>
                  Category 𝑥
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
                <TriggerMenuItem icon={<List />} selectedPreview={yColumnName}>
                  Value 𝑦
                </TriggerMenuItem>
              }
            >
              {renderColumnOptions({
                onChange: onChangeYValue,
                testIdPrefix: 'chart__settings__ycolumn',
              })}
            </MenuList>
            {yColumnName && (
              <MenuItem
                key={'axisy'}
                icon={<List />}
                data-testid={`chart__settings__remove_value__yaxis`}
              >
                <div css={menuItemWithIconOnEnd}>
                  <div css={constMenuMinWidth}>{yColumnName}</div>
                  <div css={iconSizeForPlotParams}>
                    <Trash />
                  </div>
                </div>
              </MenuItem>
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
                <div css={menuItemWithIconOnEnd}>
                  <div css={constMenuMinWidth}>{columnNameOption}</div>
                  <div css={iconSizeForPlotParams}>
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
                  <div css={constMenuMinWidth}>None</div>
                </MenuItem>
                {columnNameOptions.map((columnNameOption) => (
                  <MenuItem
                    key={columnNameOption}
                    onSelect={() => setLabelColumnName(columnNameOption)}
                    data-testid={`chart__settings__scatter_label__${columnNameOption}`}
                  >
                    <div css={constMenuMinWidth}>{columnNameOption}</div>
                  </MenuItem>
                ))}
              </MenuList>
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
                  <div css={constMenuMinWidth}>None</div>
                </MenuItem>
                {columnNameOptions.map((columnNameOption) => (
                  <MenuItem
                    key={columnNameOption}
                    onSelect={() => setSizeColumnName(columnNameOption)}
                  >
                    <div css={constMenuMinWidth}>{columnNameOption}</div>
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
                      <div css={constMenuMinWidth}>{opts.label}</div>
                    </MenuItem>
                  ))}
                </MenuList>
                <MenuItem
                  key={'show-data-labels'}
                  icon={<Hashtag />}
                  onSelect={(e) => e.preventDefault()}
                  data-testid={`chart__settings__show-data-labels`}
                >
                  <div css={menuItemWithIconOnEnd}>
                    <div css={constMenuMinWidth}>Show data labels</div>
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
                  <div css={menuItemWithIconOnEnd}>
                    <div css={constMenuMinWidth}>Vertical</div>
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
                  <div css={menuItemWithIconOnEnd}>
                    <div css={constMenuMinWidth}>Start from zero</div>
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
                  <div css={menuItemWithIconOnEnd}>
                    <div css={constMenuMinWidth}>Grid lines</div>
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
