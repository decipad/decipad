import { ELEMENT_PLOT } from '@decipad/editor-types';
import { createMultipleNodeProxyFactory } from '../../proxy';
import { ProxyFactoryConfig, ProxyFormProps } from '../types';
import { FC } from 'react';
import { mapPlotProperties, plotActions } from './utils';
import { PlotForm } from './PlotForm';

export const areaPlotConfig = {
  key: 'areaPlot' as const,
  match: { type: ELEMENT_PLOT, markType: 'area' },
  factory: createMultipleNodeProxyFactory({
    mapProperties: mapPlotProperties,
    actions: plotActions,
  }),
} satisfies ProxyFactoryConfig<any, any>;

export const AreaPlotForm: FC<ProxyFormProps<typeof areaPlotConfig>> = ({
  editor,
  proxy,
}) => {
  return <PlotForm editor={editor} proxy={proxy} />;
};
