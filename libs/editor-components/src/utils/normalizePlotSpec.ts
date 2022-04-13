/* eslint-disable no-param-reassign */
import { PlotSpec } from './plotUtils';

export const normalizePlotSpec = (
  spec: PlotSpec | undefined
): PlotSpec | undefined => {
  if (!spec) {
    return spec;
  }
  if (spec.mark.type === 'arc') {
    // pie charts
    if (spec.encoding.x) {
      spec.encoding.x = undefined;
    }
    if (spec.encoding.y) {
      spec.encoding.y = undefined;
    }
    if (spec.encoding.size) {
      spec.encoding.size = undefined;
    }
  } else if (spec.encoding.theta) {
    spec.encoding.theta = undefined;
  }

  return spec;
};
