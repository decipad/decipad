import {
  ELEMENT_VARIABLE_DEF,
  MyEditor,
  VariableSliderElement,
} from '@decipad/editor-types';
import { createMultipleNodeProxyFactory } from '../proxy';
import {
  mapVariableProperties,
  variableActions,
  setNodeProperty,
} from './utils';
import { FC } from 'react';
import { ProxyFactoryConfig, ProxyFormProps } from './types';
import { VariableForm } from './VariableForm';
import { ProxyDropdownField } from '../proxy-fields';
import { Date } from 'libs/language-interfaces/src/SerializedTypes';

export const dateVariableConfig = {
  key: 'dateVariable' as const,
  match: { type: ELEMENT_VARIABLE_DEF, variant: 'date' },
  factory: createMultipleNodeProxyFactory({
    mapProperties: (node: VariableSliderElement) => {
      return {
        ...mapVariableProperties(node),
        dateFormat: (node.coerceToType as Date).format,
      };
    },
    actions: {
      ...variableActions,
      setDateFormat: (node, editor: MyEditor, format: Date['format']) => {
        setNodeProperty(editor, node, 'coerceToType', {
          kind: 'date',
          date: 'day',
          format,
        });
      },
    },
  }),
} satisfies ProxyFactoryConfig<any, any>;

export const DateVariableForm: FC<
  ProxyFormProps<typeof dateVariableConfig>
> = ({ editor, proxy }) => {
  const { properties, actions } = proxy;

  return (
    <VariableForm editor={editor} proxy={proxy}>
      <ProxyDropdownField
        editor={editor}
        label="Date format"
        property={properties.dateFormat}
        onChange={actions.setDateFormat}
        options={[
          'YYYY/MM/DD',
          'DD/MM/YY',
          'YY/MM/DD',
          'Month D, Yr',
          'M/D/YY',
        ]}
      />
    </VariableForm>
  );
};
