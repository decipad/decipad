import { Computer } from '@decipad/computer';
import { isEnabled } from '@decipad/feature-flags';
import { ELEMENT_EVAL, MyPlatePlugin } from '@decipad/editor-types';
import { EvalCodeArea } from './EvalCodeArea';

export const createEvalPlugin = (_computer: Computer): MyPlatePlugin[] =>
  !isEnabled('UNSAFE_JS_EVAL')
    ? []
    : [
        {
          key: ELEMENT_EVAL,
          isElement: true,
          component: EvalCodeArea,
        },
      ];
