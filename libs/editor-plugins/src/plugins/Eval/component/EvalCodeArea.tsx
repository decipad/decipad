import { useEffect } from 'react';
import {
  ELEMENT_EVAL,
  EvalElement,
  PlateComponent,
  useTEditorRef,
} from '@decipad/editor-types';
import {
  assertElementType,
  useElementMutatorCallback,
  useElementRef,
  useNodeText,
} from '@decipad/editor-utils';
import { DraggableBlock } from '@decipad/editor-components';
import { EvalCodeArea as UIEvalCodeArea } from '@decipad/ui';

import _ from 'lodash';
import { evalUnsafeCode } from './evalUnsafeCode';

const evalUnsafeCodeDebounced = _.debounce(evalUnsafeCode, 250);

export const EvalCodeArea: PlateComponent = (props) => {
  assertElementType(props.element, ELEMENT_EVAL);
  const editor = useTEditorRef();
  const element = props.element as EvalElement;
  const elementRef = useElementRef(element);
  const unsafeCode = useNodeText(elementRef);
  const updateResult = useElementMutatorCallback(editor, elementRef, 'result');

  useEffect(() => {
    evalUnsafeCodeDebounced(unsafeCode ?? '')
      ?.then((expr) => updateResult(expr))
      .catch((err) => console.error(err));
  }, [updateResult, unsafeCode]);

  return (
    <DraggableBlock
      blockKind="codeLine"
      element={element}
      {...props.attributes}
    >
      <UIEvalCodeArea>{props.children}</UIEvalCodeArea>
    </DraggableBlock>
  );
};
