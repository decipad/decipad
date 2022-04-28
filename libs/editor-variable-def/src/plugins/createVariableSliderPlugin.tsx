import { ELEMENT_SLIDER } from '@decipad/editor-types';
import { Slider } from '../components';
import { createVariablePlugin } from './createVariablePlugin';

export const createVariableSliderPlugin = createVariablePlugin({
  plugins: [
    {
      key: ELEMENT_SLIDER,
      isElement: true,
      component: Slider,
      deserializeHtml: {
        rules: [
          {
            validNodeName: 'div',
            validAttribute: { 'data-type': ELEMENT_SLIDER },
          },
        ],
      },
      serializeHtml: (props) => (
        <div data-type={ELEMENT_SLIDER}>{props.children}</div>
      ),
    },
  ],
});
