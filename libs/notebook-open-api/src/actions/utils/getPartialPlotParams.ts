import type { PlotElement, PlotParams } from '@decipad/editor-types';

export const getPartialPlotParams = (
  plotParams: Partial<PlotParams>
): Partial<PlotElement> => ({
  ...plotParams,
});
