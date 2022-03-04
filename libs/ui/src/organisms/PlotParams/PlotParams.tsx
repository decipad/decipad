import { css } from '@emotion/react';
import { FC, ReactNode } from 'react';
import { LabeledInput } from '../../atoms';
import { p12Medium } from '../../primitives';

type StringSetter = (str: string) => void;

type MarkType =
  | 'bar'
  | 'circle'
  | 'square'
  | 'tick'
  | 'line'
  | 'area'
  | 'point'
  | 'arc';
interface PlotParamsProps {
  sourceVarName: string;
  sourceVarNameOptions: string[];
  setSourceVarName: StringSetter;
  markType: MarkType;
  setMarkType: StringSetter;
  columnNameOptions: string[];
  xColumnName: string;
  setXColumnName: StringSetter;
  yColumnName: string;
  setYColumnName: StringSetter;
  sizeColumnName: string;
  setSizeColumnName: StringSetter;
  colorColumnName: string;
  setColorColumnName: StringSetter;
  thetaColumnName: string;
  setThetaColumnName: StringSetter;
}

interface SelectInputProps {
  name: string;
  value: string;
  labelText: string;
  setValue: StringSetter;
  children: ReactNode;
}

const markTypes: Array<MarkType> = [
  'bar',
  'circle',
  'square',
  'tick',
  'line',
  'area',
  'point',
  'arc',
];

const selectStyles = css({
  ...p12Medium,
});

const containerStyles = css({
  display: 'grid',
  padding: '6px 12px',
  marginBottom: '8px',
  tableLayout: 'auto',
});

const mainPropsStyles = css({
  display: 'grid',
});

const channelPropsStyles = css({
  display: 'grid',
});

const SelectInput = ({
  name,
  value,
  labelText,
  setValue,
  children,
}: SelectInputProps): ReturnType<FC> => {
  return (
    <div css={selectStyles}>
      <LabeledInput forId={name} text={labelText}>
        <select
          css={selectStyles}
          id={name}
          onChange={(ev) => {
            setValue(ev.target.value);
          }}
          value={value}
        >
          {children}
        </select>
      </LabeledInput>
    </div>
  );
};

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
  const emptyColumnOption = (
    <option key="__none" value="">
      -
    </option>
  );
  const sourceVarNameOptionsOptions = [emptyColumnOption].concat(
    sourceVarNameOptions.map((sourceVarNameOption) => (
      <option key={sourceVarNameOption} value={sourceVarNameOption}>
        {sourceVarNameOption}
      </option>
    ))
  );
  const columnOptions = [emptyColumnOption].concat(
    columnNameOptions.map((columnNameOption) => (
      <option key={columnNameOption} value={columnNameOption}>
        {columnNameOption}
      </option>
    ))
  );

  const markTypeOptions = [emptyColumnOption].concat(
    markTypes.map((mark) => (
      <option key={mark} value={mark}>
        {mark}
      </option>
    ))
  );

  return (
    <div css={containerStyles}>
      <div css={mainPropsStyles}>
        <SelectInput
          name="sourceVarName"
          labelText="Source var name"
          setValue={setSourceVarName}
          value={sourceVarName}
        >
          {sourceVarNameOptionsOptions}
        </SelectInput>
        <SelectInput
          name="markType"
          labelText="Mark type"
          setValue={setMarkType}
          value={markType}
        >
          {markTypeOptions}
        </SelectInput>
      </div>
      <div css={channelPropsStyles}>
        <SelectInput
          name="xColumnName"
          labelText="Horizontal values"
          setValue={setXColumnName}
          value={xColumnName}
        >
          {columnOptions}
        </SelectInput>
        <SelectInput
          name="yColumnName"
          labelText="Vertical values"
          setValue={setYColumnName}
          value={yColumnName}
        >
          {columnOptions}
        </SelectInput>
        <SelectInput
          name="sizeColumnName"
          labelText="Size values"
          setValue={setSizeColumnName}
          value={sizeColumnName}
        >
          {columnOptions}
        </SelectInput>
        <SelectInput
          name="colorColumnName"
          labelText="Color values"
          setValue={setColorColumnName}
          value={colorColumnName}
        >
          {columnOptions}
        </SelectInput>
        <SelectInput
          name="thetaColumnName"
          labelText="Theta values"
          setValue={setThetaColumnName}
          value={thetaColumnName}
        >
          {columnOptions}
        </SelectInput>
      </div>
    </div>
  );
};
