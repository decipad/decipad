/* eslint-disable no-param-reassign */
import { PlotSpec } from './plotUtils';

const TEALS = [
  '#15B9A5',
  '#084A42',
  '#A1E3DB',
  '#0D6F63',
  '#D0F1ED',
  '#119484',
  '#73D5C9',
  '#44C7B7',
];

const REDS = [
  '#F04545',
  '#F9B5B5',
  '#601C1C',
  '#902929',
  '#FCDADA',
  '#C03737',
  '#F68F8F',
  '#F36A6A',
];

const YELLOWS = [
  '#F5D548',
  '#66581A',
  '#FFE368',
  '#B59019',
  '#FFDC42',
  '#FFEA8E',
  '#FFF1B3',
];

const PALETTE = TEALS.map((teal, index) => [
  teal,
  REDS[index],
  YELLOWS[index],
]).flat();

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
    if (!spec.mark.theta) {
      spec.mark.theta = 0;
    }
    if (!spec.mark.innerRadius) {
      spec.mark.innerRadius = 50;
    }
    if (spec.encoding.theta?.scale) {
      spec.encoding.theta.scale = undefined;
    }
  } else if (spec.encoding.theta) {
    spec.encoding.theta = undefined;
  }

  if (spec.mark.type === 'line' || spec.mark.type === 'area') {
    if (!spec.mark.point) {
      spec.mark.point = true;
    }
    if (!spec.mark.interpolate) {
      spec.mark.interpolate = 'linear';
    }
    if (spec.encoding.color) {
      spec.encoding.color = undefined;
    }
    if (spec.encoding.size) {
      spec.encoding.size = undefined;
    }
  }

  if (spec.mark.type === 'bar' && !spec.mark.cornerRadiusEnd) {
    spec.mark.cornerRadiusEnd = 4;
  }

  if (spec.encoding.color && !spec.encoding.color.scale) {
    spec.encoding.color.scale = { range: PALETTE };
  }

  if (!spec.config) {
    spec.config = {};
  }
  if (!spec.config.legend) {
    spec.config.legend = {
      direction: 'horizontal',
      orient: 'top',
    };
  }

  return spec;
};
