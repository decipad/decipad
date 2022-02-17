import { FC } from 'react';
import { CellInput } from '../../atoms';

type StringSetter = (str: string) => void;

interface PlotParamsProps {
  sourceVarName: string;
  setSourceVarName: StringSetter;
  xColumnName: string;
  setXColumnName: StringSetter;
  yColumnName: string;
  setYColumnName: StringSetter;
  readOnly: boolean;
}

export const PlotParams = ({
  sourceVarName,
  setSourceVarName,
  readOnly,
  xColumnName,
  setXColumnName,
  yColumnName,
  setYColumnName,
}: PlotParamsProps): ReturnType<FC> => {
  return (
    <div>
      <CellInput
        onChange={setSourceVarName}
        placeholder="variable name"
        readOnly={readOnly}
        value={sourceVarName}
      />
      <CellInput
        onChange={setXColumnName}
        placeholder="x column name"
        readOnly={readOnly}
        value={xColumnName}
      />
      <CellInput
        onChange={setYColumnName}
        placeholder="y column name"
        readOnly={readOnly}
        value={yColumnName}
      />
    </div>
  );
};
