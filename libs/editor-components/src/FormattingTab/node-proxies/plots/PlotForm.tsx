import { FC, ReactNode } from 'react';
import { FormWrapper } from '../../FormWrapper';
import { ProxyDropdownField, ProxyStringField } from '../../proxy-fields';
import { ProxyFormProps } from '../types';
import { genericPlotConfig } from './generic';
import { withDefault } from '../../proxy';
import { SerializedType } from '@decipad/language-interfaces';
import { availableAggregations } from '@decipad/language-aggregations';
import { ProxyPlotDataSourceDropdownField } from '../../proxy-fields/ProxyPlotDataSourceDropdownField';

export const PlotForm: FC<
  ProxyFormProps<typeof genericPlotConfig> & { children?: ReactNode }
> = ({ editor, proxy: { properties, actions }, children }) => (
  <FormWrapper>
    <ProxyDropdownField
      editor={editor}
      label="Visualization"
      property={properties.markType}
      onChange={actions.setMarkType}
      options={[
        'line',
        'bar',
        'arc',
        'combo',
        'area',
        'point',
        'funnel',
        'radar',
      ]}
      labelForValue={(variant) =>
        ({
          line: 'Line',
          bar: 'Bar',
          arc: 'Arc',
          combo: 'Combo',
          area: 'Area',
          point: 'Point',
          funnel: 'Funnel',
          radar: 'Radar',
        }[variant])
      }
    />
    <ProxyPlotDataSourceDropdownField
      editor={editor}
      label="Data"
      property={withDefault(properties.sourceVarName, '')}
      onChange={actions.setSourceVarName}
      onXColumnNameChange={actions.setXColumnName}
      onYColumnNamesChange={actions.setYColumnNames}
      onYColumnChartTypesChange={actions.setYColumnChartTypes}
      placeholder="Select data..."
      filterType={filterPlotType}
    />
    <ProxyStringField
      editor={editor}
      label="Caption"
      property={properties.title}
      onChange={actions.setTitle}
      placeholder="Enter caption..."
    />
    {children}
  </FormWrapper>
);

const allowedKinds: SerializedType['kind'][] = ['table'];

const allowedColumnKinds = allowedKinds.filter(
  (kind) => availableAggregations(kind).length > 0
);

const filterPlotType = (serializedType: SerializedType) => {
  if (allowedKinds.includes(serializedType.kind)) return true;
  if (
    serializedType.kind === 'column' &&
    allowedColumnKinds.includes(serializedType.cellType.kind)
  ) {
    return true;
  }
  return false;
};
