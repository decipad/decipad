import { ELEMENT_PLOT } from '@decipad/editor-types';
import { createMultipleNodeProxyFactory } from '../../proxy';
import { ProxyFactoryConfig, ProxyFormProps } from '../types';
import { FC } from 'react';
import { mapPlotProperties, plotActions } from './utils';
import { PlotForm } from './PlotForm';

export const barPlotConfig = {
  key: 'barPlot' as const,
  match: { type: ELEMENT_PLOT, markType: 'bar' },
  factory: createMultipleNodeProxyFactory({
    mapProperties: mapPlotProperties,
    actions: plotActions,
  }),
} satisfies ProxyFactoryConfig<any, any>;

export const BarPlotForm: FC<ProxyFormProps<typeof barPlotConfig>> = ({
  editor,
  proxy,
}) => {
  // const { properties, actions } = proxy;
  return <PlotForm editor={editor} proxy={proxy} />;
};
