import { useEffect } from 'react';
import {
  EvalElement,
  PlateComponent,
  useTEditorRef,
} from '@decipad/editor-types';
import { getNodeString } from '@udecode/plate';
import { useElementMutatorCallback } from '@decipad/editor-utils';
import { evalUnsafeCode } from './evalUnsafeCode';

export const EvalCodeArea: PlateComponent = (props) => {
  const editor = useTEditorRef();
  const element = props.element as EvalElement;
  const unsafeCode = getNodeString(element);
  const updateResult = useElementMutatorCallback(editor, element, 'result');

  useEffect(
    () => evalUnsafeCode(unsafeCode, updateResult),
    [updateResult, unsafeCode]
  );

  return (
    <div
      css={{ border: '1px red solid !important', borderRadius: '4px' }}
      {...props.attributes}
    >
      {props.children}
    </div>
  );
};
