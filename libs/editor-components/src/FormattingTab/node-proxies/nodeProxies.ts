import { AnyProxyFactoryConfig, ProxyFormsByKey } from './types';
import {
  SliderVariableForm,
  sliderVariableConfig,
} from './widgets/sliderVariable';
import {
  GenericVariableForm,
  genericVariableConfig,
} from './widgets/genericVariable';
import { ResultForm, resultConfig } from './widgets/result';
import {
  DropdownVariableForm,
  dropdownVariableConfig,
} from './widgets/dropdownVariable';
import { MetricForm, metricConfig } from './widgets/metric';
import { dateVariableConfig, DateVariableForm } from './widgets/dateVariable';
import { barPlotConfig, BarPlotForm } from './plots/bar';
import { linePlotConfig, LinePlotForm } from './plots/line';
import { piePlotConfig, PiePlotForm } from './plots/pie';
import { scatterPlotConfig, ScatterPlotForm } from './plots/scatter';
import { comboPlotConfig, ComboPlotForm } from './plots/combo';
import { areaPlotConfig, AreaPlotForm } from './plots/area';
import { funnelPlotConfig, FunnelPlotForm } from './plots/funnel';
import { radarPlotConfig, RadarPlotForm } from './plots/radar';
import { genericPlotConfig, GenericPlotForm } from './plots/generic';

// The first proxy factory that matches all selected nodes will be used
export const proxyFactories = [
  // widgets variables
  dateVariableConfig,
  sliderVariableConfig,
  dropdownVariableConfig,
  genericVariableConfig, // generic

  // widget display
  resultConfig,
  metricConfig,

  // plots
  barPlotConfig,
  linePlotConfig,
  piePlotConfig,
  scatterPlotConfig,
  comboPlotConfig,
  areaPlotConfig,
  funnelPlotConfig,
  radarPlotConfig,
  genericPlotConfig, // generic
] satisfies AnyProxyFactoryConfig[];

export const proxyFormsByKey: ProxyFormsByKey<typeof proxyFactories> = {
  // widgets variables
  dateVariable: DateVariableForm,
  sliderVariable: SliderVariableForm,
  dropdownVariable: DropdownVariableForm,
  genericVariable: GenericVariableForm, // generic

  // widget display
  result: ResultForm,
  metric: MetricForm,

  // plots
  barPlot: BarPlotForm,
  linePlot: LinePlotForm,
  piePlot: PiePlotForm,
  scatterPlot: ScatterPlotForm,
  comboPlot: ComboPlotForm,
  areaPlot: AreaPlotForm,
  funnelPlot: FunnelPlotForm,
  radarPlot: RadarPlotForm,
  genericPlot: GenericPlotForm,
};
