import { PlatePlugin } from '@udecode/plate';
import { ELEMENT_CAPTION, ELEMENT_VARIABLE_DEF } from '@decipad/editor-types';
import { Caption, VariableDef } from '../components';
import { createNormalizeCaptionPlugin } from './createNormalizeCaptionPlugin';

interface VariablePlugin {
  plugins: PlatePlugin[];
}

export const createVariablePlugin =
  ({ plugins }: VariablePlugin) =>
  (): PlatePlugin => ({
    key: ELEMENT_VARIABLE_DEF,
    component: VariableDef,
    isElement: true,
    deserializeHtml: {
      rules: [
        {
          validNodeName: 'div',
          validAttribute: { 'data-type': `var-${ELEMENT_VARIABLE_DEF}` },
        },
      ],
    },
    serializeHtml: (props) => (
      <div data-type={`var-${ELEMENT_VARIABLE_DEF}`}>{props.children}</div>
    ),
    plugins: [
      // createNormalizeVariableDefPlugin(),
      createNormalizeCaptionPlugin(),
      {
        key: ELEMENT_CAPTION,
        isElement: true,
        component: Caption,
        deserializeHtml: {
          rules: [{ validAttribute: { 'data-type': ELEMENT_CAPTION } }],
        },
        serializeHtml: (props) => (
          <div data-type={ELEMENT_CAPTION}>{props.children}</div>
        ),
      },
      ...plugins,
    ],
  });
