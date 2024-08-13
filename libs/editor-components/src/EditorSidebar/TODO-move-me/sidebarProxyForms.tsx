import { type FC } from 'react';
import { type NodeProxiesByType } from './sidebarNodeProxies';
import {
  ELEMENT_PARAGRAPH,
  ELEMENT_VARIABLE_DEF,
  VariableDefinitionElement,
  useMyEditorRef,
} from '@decipad/editor-types';
import { capitalize } from 'lodash';

const defVariants: VariableDefinitionElement['variant'][] = [
  'toggle',
  'date',
  'dropdown',
  'slider',
];

export const proxyFormsByType: {
  [key in keyof NodeProxiesByType]: FC<{ proxy: NodeProxiesByType[key] }>;
} = {
  [ELEMENT_VARIABLE_DEF]: ({ proxy }) => {
    const editor = useMyEditorRef();

    const { variant } = proxy.properties;
    const { setVariant } = proxy.actions;

    return (
      <label>
        Variable type:{' '}
        <select
          value={variant === 'varies' ? 'varies' : variant.value}
          onChange={(event) => {
            const { value } = event.target;
            if (value !== 'varies') {
              setVariant(editor, value as any);
            }
          }}
        >
          {variant === 'varies' && <option value="varies" />}

          {defVariants.map((option) => (
            <option value={option}>{capitalize(option)}</option>
          ))}
        </select>
      </label>
    );
  },
  [ELEMENT_PARAGRAPH]: () => null,
};
