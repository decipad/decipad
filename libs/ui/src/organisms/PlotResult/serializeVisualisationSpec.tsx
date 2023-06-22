import { PlainObject } from 'react-vega';
import { InlineData } from 'vega-lite/build/src/data';
import { PlotSpec } from './PlotResult';

interface SerializeVisualisationSpecProps {
  readonly data: PlainObject;
  readonly repeatedColumns: string[] | undefined;
  readonly spec: NonNullable<PlotSpec>;
}

export const serializeVisualisationSpec = ({
  data,
  repeatedColumns,
  spec,
}: SerializeVisualisationSpecProps) => {
  const hasMoreThanOneDimension = (repeatedColumns || []).length > 1;
  const repeat = hasMoreThanOneDimension
    ? {
        repeat: {
          layer: repeatedColumns,
        },
      }
    : {};

  const innerColor = {
    color: {
      ...(spec.encoding?.color || {}),
      legend: {
        orient: 'bottom',
        direction: 'horizontal',
        ...(spec.encoding?.color?.legend || {}),
      },
    },
  };

  const { color, ...specEncodingNoColor } = spec.encoding || {};
  const specInside = {
    ...spec,
    encoding: {
      ...specEncodingNoColor,
      ...innerColor,
    },
  };

  const innerSpec = hasMoreThanOneDimension ? { spec: specInside } : specInside;

  return {
    $schema: 'https://vega.github.io/schema/vega-lite/v5.json',
    data: {
      values: data.table,
    } as InlineData,
    width: 'container',
    height: 'container',
    view: { stroke: 'transparent' },
    ...repeat,
    ...innerSpec,
  };
};
