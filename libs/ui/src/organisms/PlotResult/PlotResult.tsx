import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { FC, useEffect, useState } from 'react';
import { VegaLite, VisualizationSpec } from 'react-vega';
import type { VegaProps } from 'react-vega/lib/Vega';
import { Field } from 'vega-lite/build/src/channeldef';
import { InlineData } from 'vega-lite/build/src/data';
import { LayerSpec } from 'vega-lite/build/src/spec';
import { LayerRepeatMapping } from 'vega-lite/build/src/spec/repeat';
import { mobileQuery } from '../../primitives';
import { usePlotTheme } from './usePlotTheme';

const styles = css({
  width: '100%',
  height: 365,
  // Couldn't find another way to attach styles to the underlying SVG for responsiveness.
  '& > canvas': {
    maxWidth: '100%',
  },
  [mobileQuery]: {
    height: 225,
  },
});

type SpecConfig = VegaProps['spec']['config'];

type Spec = VegaProps['spec'] & {
  config: SpecConfig & { encoding?: { color: { scheme: string | undefined } } };
};

interface PlotResultProps {
  spec: NonNullable<Spec>;
  data: NonNullable<VegaProps['data']>;
  repeatedColumns?: string[];
  onError?: VegaProps['onError'];
}

export const PlotResult = ({
  spec,
  data,
  repeatedColumns,
  onError = noop,
}: PlotResultProps): ReturnType<FC> => {
  const [isMobile, setIsMobile] = useState<boolean>(false);

  useEffect(() => {
    function handleResize() {
      setIsMobile(window.innerWidth < 640);
    }

    handleResize();

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // For some reason, react-vega seems to add 10px to the width.
  const specObject: VisualizationSpec = {
    $schema: 'https://vega.github.io/schema/vega-lite/v5.json',
    data: {
      values: data.table,
    } as InlineData,
    width: 'container',
    height: 'container',
    view: { stroke: 'transparent' },
    repeat: (repeatedColumns
      ? { layer: repeatedColumns }
      : undefined) as LayerRepeatMapping,
    spec: {
      ...spec,
      encoding: {
        ...(spec.encoding || {}),
        ...(isMobile
          ? {
              color: {
                ...(spec.encoding.color || {}),
                legend: {
                  orient: 'bottom',
                  direction: 'horizontal',
                },
              },
            }
          : {}),
      },
    } as LayerSpec<Field>,
  };
  return (
    <VegaLite
      css={styles}
      renderer="canvas"
      spec={specObject}
      onError={onError}
      actions={false}
      config={usePlotTheme()}
    />
  );
};
