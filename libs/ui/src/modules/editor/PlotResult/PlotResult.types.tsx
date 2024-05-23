import { PlotParamsVariables } from '../PlotParams/types';

export type PlainObject = {
  readonly table: any[];
};

export interface PlotResultNewProps {
  readonly data: PlainObject;
  readonly repeatedColumns?: string[];
}

export type PlotResultProps = PlotResultNewProps & Partial<PlotParamsVariables>;
