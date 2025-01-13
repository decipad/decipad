import { ELEMENT_PLOT } from '@decipad/editor-types';
import { createMultipleNodeProxyFactory } from '../../proxy';
import { ProxyFactoryConfig, ProxyFormProps } from '../types';
import { FC } from 'react';
import { mapPlotProperties, plotActions } from './utils';
import { PlotForm } from './PlotForm';

export const funnelPlotConfig = {
  key: 'funnelPlot' as const,
  match: { type: ELEMENT_PLOT, markType: 'funnel' },
  factory: createMultipleNodeProxyFactory({
    mapProperties: mapPlotProperties,
    actions: plotActions,
  }),
} satisfies ProxyFactoryConfig<any, any>;

export const FunnelPlotForm: FC<ProxyFormProps<typeof funnelPlotConfig>> = ({
  editor,
  proxy,
}) => {
  return <PlotForm editor={editor} proxy={proxy} />;
};
