import { ELEMENT_PLOT } from '@decipad/editor-types';
import { createMultipleNodeProxyFactory } from '../../proxy';
import { ProxyFactoryConfig, ProxyFormProps } from '../types';
import { FC } from 'react';
import { mapPlotProperties, plotActions } from './utils';
import { PlotForm } from './PlotForm';

export const linePlotConfig = {
  key: 'linePlot' as const,
  match: { type: ELEMENT_PLOT, markType: 'line' },
  factory: createMultipleNodeProxyFactory({
    mapProperties: mapPlotProperties,
    actions: plotActions,
  }),
} satisfies ProxyFactoryConfig<any, any>;

export const LinePlotForm: FC<ProxyFormProps<typeof linePlotConfig>> = ({
  editor,
  proxy,
}) => {
  return <PlotForm editor={editor} proxy={proxy} />;
};
