import { BasePlotProps } from '@decipad/editor-types';

export type PlainObject = {
  readonly table: any[];
};

export interface PlotResultNewProps {
  readonly data?: PlainObject;
}

export type PlotResultProps = PlotResultNewProps & Partial<BasePlotProps>;
