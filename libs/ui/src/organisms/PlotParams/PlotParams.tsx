import { css } from '@emotion/react';
import { FC, ReactNode } from 'react';
import { Label } from '../../atoms';
import { blue50, grey100, p12Medium } from '../../primitives';

type StringSetter = (str: string) => void;

const markTypes = [
  'bar',
  'circle',
  'square',
  'tick',
  'line',
  'area',
  'point',
  'arc',
] as const;
type MarkType = typeof markTypes[number];

interface PlotParamsProps {
  readonly sourceVarName: string;
  readonly sourceVarNameOptions: ReadonlyArray<string>;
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
}

interface SelectInputProps {
  readonly labelText: string;
  readonly children: ReactNode;
  readonly value: string;
  readonly setValue: StringSetter;
}

const selectStylesFont = css(p12Medium);

const selectStyles = css({
  backgroundColor: blue50.rgb,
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
          css={[selectStylesFont, selectStyles]}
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
      <span css={selectStylesFont}>{labelText}:</span>
    </Label>
  );
};

const containerStyles = css({
  display: 'flex',
  gap: '16px',
  flexWrap: 'wrap',
  paddingLeft: '30px',
  borderLeft: `4px solid ${grey100.rgb}`,
  width: 'min(100%, 580px)',
  margin: 'auto',
  marginBottom: '21px',
});

export const PlotParams = ({
  sourceVarName,
  sourceVarNameOptions,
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
}: PlotParamsProps): ReturnType<FC> => {
  const emptyColumnOption = <option key="__none" value=""></option>;
  const sourceVarNameOptionsOptions = sourceVarNameOptions
    .map((sourceVarNameOption) => (
      <option key={sourceVarNameOption} value={sourceVarNameOption}>
        {sourceVarNameOption}
      </option>
    ))
    .concat(emptyColumnOption);

  const columnOptions = columnNameOptions
    .map((columnNameOption) => (
      <option key={columnNameOption} value={columnNameOption}>
        {columnNameOption}
      </option>
    ))
    .concat(emptyColumnOption);

  const markTypeOptions = markTypes
    .map((mark) => (
      <option key={mark} value={mark}>
        {mark}
      </option>
    ))
    .concat(emptyColumnOption);

  return (
    <div css={containerStyles}>
      <SelectInput
        labelText="Table"
        setValue={setSourceVarName}
        value={sourceVarName}
      >
        {sourceVarNameOptionsOptions}
      </SelectInput>
      <SelectInput labelText="Chart" setValue={setMarkType} value={markType}>
        {markTypeOptions}
      </SelectInput>
      <SelectInput labelText="x" setValue={setXColumnName} value={xColumnName}>
        {columnOptions}
      </SelectInput>
      <SelectInput labelText="y" setValue={setYColumnName} value={yColumnName}>
        {columnOptions}
      </SelectInput>
      <SelectInput
        labelText="Sizes"
        setValue={setSizeColumnName}
        value={sizeColumnName}
      >
        {columnOptions}
      </SelectInput>
      <SelectInput
        labelText="Colors"
        setValue={setColorColumnName}
        value={colorColumnName}
      >
        {columnOptions}
      </SelectInput>
      <SelectInput
        labelText="Theta"
        setValue={setThetaColumnName}
        value={thetaColumnName}
      >
        {columnOptions}
      </SelectInput>
    </div>
  );
};
