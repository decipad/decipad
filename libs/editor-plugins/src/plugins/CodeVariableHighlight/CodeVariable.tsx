import { PlateComponent, RichText, useTEditorRef } from '@decipad/editor-types';
import { useComputer } from '@decipad/react-contexts';
import { CodeVariable as UICodeVariable } from '@decipad/ui';
import { useCallback } from 'react';
import {
  findNodePath,
  focusEditor,
  getEndPoint,
  toSlateNode,
} from '@udecode/plate';
import { VariableInfo, setSelection } from '@decipad/editor-utils';

type VariableScope = 'local' | 'global' | 'undefined';

type VisibleVariables = {
  global: ReadonlySet<string>;
  local: ReadonlySet<string>;
};

type CodeLeaf = PlateComponent<{
  leaf: RichText & VariableInfo;
}>;

export const getVariableScope = (
  variableName: string,
  vars: VisibleVariables | undefined
): VariableScope => {
  if (vars?.local.has(variableName)) {
    return 'local';
  }
  if (vars?.global.has(variableName)) {
    return 'global';
  }
  return 'undefined';
};

export const CodeVariable: CodeLeaf = ({
  attributes,
  children,
  leaf: { variableName, blockId, isDeclaration, text },
}) => {
  // console.log('variableName', variableName);
  const computer = useComputer();
  const defBlockId = computer.getVarBlockId$.use(variableName);
  // console.log('defBlockId', defBlockId);
  const visibleVariables = computer.getBlockIdResult$.useWithSelector(
    (x) => x?.visibleVariables,
    blockId
  );
  // console.log('visibleVariables', visibleVariables);

  const variableScope = getVariableScope(variableName, visibleVariables);
  // console.log('variableScope', variableScope);
  const variableMissing = variableScope === 'undefined';
  // console.log('variableMissing', variableMissing);

  const provideVariableDefLink =
    !isDeclaration && !variableMissing && typeof defBlockId === 'string';

  const editor = useTEditorRef();
  const goToDefinition = useCallback(() => {
    if (provideVariableDefLink && defBlockId) {
      const el = document.getElementById(defBlockId);
      if (el) {
        const slateNode = toSlateNode(editor, el);
        if (slateNode) {
          const path = findNodePath(editor, slateNode);
          if (path) {
            focusEditor(editor);
            const anchor = getEndPoint(editor, path);
            setSelection(editor, { anchor, focus: anchor });
          }
        }
      }
    }
  }, [defBlockId, editor, provideVariableDefLink]);

  if (!text) {
    return <span {...attributes}>{children}</span>;
  }

  return (
    <span {...attributes}>
      <UICodeVariable
        provideVariableDefLink={provideVariableDefLink}
        variableScope={variableScope}
        variableMissing={variableMissing && !isDeclaration}
        defBlockId={defBlockId}
        onGoToDefinition={goToDefinition}
      >
        {children}
      </UICodeVariable>
    </span>
  );
};
