import { FC } from 'react';
import { LabeledInput } from '../../atoms';

type StringSetter = (str: string) => void;

interface PlotParamsProps {
  sourceVarName: string;
  sourceVarNameOptions: string[];
  setSourceVarName: StringSetter;
  columnNameOptions: string[];
  xColumnName: string;
  setXColumnName: StringSetter;
  yColumnName: string;
  setYColumnName: StringSetter;
  readOnly: boolean;
}

export const PlotParams = ({
  sourceVarName,
  sourceVarNameOptions,
  columnNameOptions,
  setSourceVarName,
  readOnly,
  xColumnName,
  setXColumnName,
  yColumnName,
  setYColumnName,
}: PlotParamsProps): ReturnType<FC> => {
  return (
    <div>
      <div>
        <LabeledInput forId="sourceVarName" text="Source var name">
          <select
            id="sourceVarName"
            onChange={(ev) => setSourceVarName(ev.target.value)}
            placeholder="variable name"
            disabled={readOnly}
            value={sourceVarName}
          >
            {sourceVarNameOptions.map((sourceVarNameOption) => (
              <option value={sourceVarNameOption}>{sourceVarNameOption}</option>
            ))}
          </select>
        </LabeledInput>
      </div>
      <div>
        <LabeledInput forId="xColumnName" text="Horizontal column">
          <select
            id="xColumnName"
            onChange={(ev) => setXColumnName(ev.target.value)}
            disabled={readOnly}
            value={xColumnName}
          >
            {columnNameOptions.map((columnNameOption) => (
              <option key={columnNameOption} value={columnNameOption}>
                {columnNameOption}
              </option>
            ))}
          </select>
        </LabeledInput>
      </div>
      <div>
        <LabeledInput forId="yColumnName" text="Vertical column">
          <select
            id="yColumnName"
            onChange={(ev) => setYColumnName(ev.target.value)}
            disabled={readOnly}
            value={yColumnName}
          >
            {columnNameOptions.map((columnNameOption) => (
              <option key={columnNameOption} value={columnNameOption}>
                {columnNameOption}
              </option>
            ))}
          </select>
        </LabeledInput>
      </div>
    </div>
  );
};
