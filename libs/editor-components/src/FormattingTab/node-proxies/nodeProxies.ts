import { AnyProxyFactoryConfig, ProxyFormsByKey } from './types';
import { SliderVariableForm, sliderVariableConfig } from './sliderVariable';
import { GenericVariableForm, genericVariableConfig } from './genericVariable';
import { ResultForm, resultConfig } from './result';

// The first proxy factory that matches all selected nodes will be used
export const proxyFactories = [
  sliderVariableConfig,
  genericVariableConfig,
  resultConfig,
] satisfies AnyProxyFactoryConfig[];

export const proxyFormsByKey: ProxyFormsByKey<typeof proxyFactories> = {
  sliderVariable: SliderVariableForm,
  genericVariable: GenericVariableForm,
  result: ResultForm,
};
