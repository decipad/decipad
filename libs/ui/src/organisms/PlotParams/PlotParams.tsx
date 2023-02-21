import { css } from '@emotion/react';
import { FC, ReactNode, useState } from 'react';
import { Label, MenuItem, TriggerMenuItem } from '../../atoms';
import { Brush, List, Plot, Settings, Table } from '../../icons';
import { MenuList } from '../../molecules';
import { cssVar, p12Medium, p13Medium } from '../../primitives';
import { hideOnPrint } from '../../styles/editor-layout';

type StringSetter<T extends string | undefined = string> = (str: T) => void;

const markTypes = ['line', 'bar', 'arc', 'area', 'point'] as const;

type MarkType = typeof markTypes[number];

const markTypeNames: Record<MarkType, string> = {
  bar: 'Bar',
  line: 'Line',
  point: 'Point',
  area: 'Area',
  arc: 'Pie',
};

const shapes = ['point', 'circle', 'square', 'tick'];

export interface PlotParamsProps {
  readonly sourceVarName: string;
  readonly sourceVarNameOptions: ReadonlyArray<string>;
  readonly sourceExprRefOptions?: ReadonlyArray<string>;
  readonly setSourceVarName: StringSetter;
  readonly markType: MarkType;
  readonly setMarkType: StringSetter;
  readonly columnNameOptions: ReadonlyArray<string>;
  readonly xColumnName: string;
  readonly setXColumnName: StringSetter;
  readonly yColumnName: string;
  readonly setYColumnName: StringSetter;
  readonly sizeColumnName: string;
  readonly setSizeColumnName: StringSetter;
  readonly colorColumnName: string;
  readonly setColorColumnName: StringSetter;
  readonly thetaColumnName: string;
  readonly setThetaColumnName: StringSetter;
  readonly colorScheme?: string;
  readonly setColorScheme: StringSetter;
  readonly shape: string;
  readonly setShape: StringSetter;
}

interface SelectInputProps {
  readonly labelText: string;
  readonly children: ReactNode;
  readonly value: string;
  readonly setValue: StringSetter;
}

const selectFontStyles = css(p12Medium);

const rightSlotStyles = css({
  display: 'grid',
  alignItems: 'center',
  width: '16px',
});

const selectStyles = css({
  backgroundColor: cssVar('highlightColor'),
  width: '100%',
  maxWidth: '140px',
});

const SelectInput = ({
  labelText,
  children,
  value,
  setValue,
}: SelectInputProps): ReturnType<FC> => {
  return (
    <Label
      renderContent={(id) => (
        <select
          css={[selectFontStyles, selectStyles]}
          id={id}
          onChange={(ev) => {
            setValue(ev.target.value);
          }}
          value={value}
        >
          {children}
        </select>
      )}
    >
      <span css={selectFontStyles}>{labelText}:</span>
    </Label>
  );
};

const wrapperContainerStyles = css({
  marginBottom: '20px',
});

const colorSchemes = [
  'deciblues',
  'accent',
  'category20',
  'dark2',
  'paired',
  'pastel1',
  'pastel2',
  'set2',
  'set3',
];

const buttonStyles = css({
  borderRadius: '6px',
  border: `1px solid ${cssVar('borderColor')}`,
  backgroundColor: cssVar('tintedBackgroundColor'),

  ':hover, :focus': {
    backgroundColor: cssVar('strongHighlightColor'),
  },
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  padding: '4px',
});

const iconStyles = css({
  width: '12px',
});

const buttonTextStyles = css(p13Medium, {
  whiteSpace: 'nowrap',
  padding: '0 4px',
});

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
}: PlotParamsProps): ReturnType<FC> => {
  const [open, setOpen] = useState(false);

  return (
    <div css={[wrapperContainerStyles, hideOnPrint]}>
      <MenuList
        root
        dropdown
        open={open}
        onChangeOpen={setOpen}
        trigger={
          <button css={buttonStyles}>
            <span css={iconStyles}>{<Settings />}</span>
            <span css={buttonTextStyles}>Settings</span>
          </button>
        }
      >
        <MenuList
          itemTrigger={
            <TriggerMenuItem icon={<Table />}>
              <div css={{ minWidth: '132px' }}>Source table</div>
            </TriggerMenuItem>
          }
        >
          {sourceVarNameOptions.map((sourceVarName, index) => {
            return (
              <MenuItem
                key={sourceVarName}
                onSelect={() => {
                  setSourceVarName(
                    sourceExprRefOptions?.[index] ?? sourceVarName
                  );
                }}
              >
                {sourceVarName}
              </MenuItem>
            );
          })}
        </MenuList>
        <MenuList
          itemTrigger={
            <TriggerMenuItem icon={<Plot />}>
              <div css={{ minWidth: '132px' }}>Chart type</div>
            </TriggerMenuItem>
          }
        >
          {markTypes.map((mark) => {
            const type = shapes.includes(mark) ? 'point' : mark;

            return (
              <MenuItem
                key={type}
                onSelect={() => setMarkType(type)}
                // selected={type.kind === 'number' && type.unit == null}
              >
                {markTypeNames[mark]}
              </MenuItem>
            );
          })}
        </MenuList>
        {(markType === 'bar' || markType === 'arc') && (
          <MenuList
            itemTrigger={
              <TriggerMenuItem icon={<List />}>
                <div css={{ minWidth: '132px' }}>Colors</div>
              </TriggerMenuItem>
            }
          >
            {columnNameOptions.map((columnNameOption) => (
              <MenuItem
                key={columnNameOption}
                onSelect={() => setColorColumnName(columnNameOption)}
              >
                {columnNameOption}
              </MenuItem>
            ))}
          </MenuList>
        )}

        {markType === 'arc' && (
          <MenuList
            itemTrigger={
              <TriggerMenuItem icon={<List />}>
                <div css={{ minWidth: '132px' }}>Slice size</div>
              </TriggerMenuItem>
            }
          >
            {columnNameOptions.map((columnNameOption) => (
              <MenuItem
                key={columnNameOption}
                onSelect={() => setThetaColumnName(columnNameOption)}
              >
                {columnNameOption}
              </MenuItem>
            ))}
          </MenuList>
        )}

        {(markType === 'bar' || markType === 'arc') && colorColumnName && (
          <MenuList
            itemTrigger={
              <TriggerMenuItem icon={<Brush />}>
                <div css={{ minWidth: '132px' }}>Color scheme</div>
              </TriggerMenuItem>
            }
          >
            {colorSchemes.map((colorScheme) => (
              <MenuItem
                key={colorScheme}
                onSelect={() => setColorScheme(colorScheme)}
              >
                {colorScheme}
              </MenuItem>
            ))}
          </MenuList>
        )}
        {markType !== 'arc' && (
          <>
            <MenuList
              itemTrigger={
                <TriggerMenuItem>
                  <div css={{ minWidth: '132px' }}>Label</div>
                </TriggerMenuItem>
              }
            >
              {columnNameOptions.map((columnNameOption) => (
                <MenuItem
                  key={columnNameOption}
                  onSelect={() => setXColumnName(columnNameOption)}
                >
                  {columnNameOption}
                </MenuItem>
              ))}
            </MenuList>
            <MenuList
              itemTrigger={
                <TriggerMenuItem>
                  <div css={{ minWidth: '132px' }}>Value</div>
                </TriggerMenuItem>
              }
            >
              {columnNameOptions.map((columnNameOption) => (
                <MenuItem
                  key={columnNameOption}
                  onSelect={() => setYColumnName(columnNameOption)}
                >
                  {columnNameOption}
                </MenuItem>
              ))}
            </MenuList>
          </>
        )}
        {(shapes.includes(markType) || markType === 'area') && (
          <MenuList
            itemTrigger={
              <TriggerMenuItem>
                <div css={{ minWidth: '132px' }}>Point size</div>
              </TriggerMenuItem>
            }
          >
            {columnNameOptions.map((columnNameOption) => (
              <MenuItem
                key={columnNameOption}
                onSelect={() => setSizeColumnName(columnNameOption)}
              >
                {columnNameOption}
              </MenuItem>
            ))}
          </MenuList>
        )}
      </MenuList>
    </div>
  );
};
