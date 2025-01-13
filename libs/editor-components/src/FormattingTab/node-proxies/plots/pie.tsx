import { ELEMENT_PLOT } from '@decipad/editor-types';
import { createMultipleNodeProxyFactory } from '../../proxy';
import { ProxyFactoryConfig, ProxyFormProps } from '../types';
import { FC } from 'react';
import { mapPlotProperties, plotActions } from './utils';
import { PlotForm } from './PlotForm';

export const piePlotConfig = {
  key: 'piePlot' as const,
  match: { type: ELEMENT_PLOT, markType: 'arc' },
  factory: createMultipleNodeProxyFactory({
    mapProperties: mapPlotProperties,
    actions: plotActions,
  }),
} satisfies ProxyFactoryConfig<any, any>;

export const PiePlotForm: FC<ProxyFormProps<typeof piePlotConfig>> = ({
  editor,
  proxy,
}) => {
  return <PlotForm editor={editor} proxy={proxy} />;
};
