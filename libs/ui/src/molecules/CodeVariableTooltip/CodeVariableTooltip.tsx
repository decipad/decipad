import { FC, ReactNode, useCallback } from 'react';
import { css } from '@emotion/react';
import type { SerializedType, Result } from '@decipad/computer';
import {
  findNodePath,
  focusEditor,
  getEndPoint,
  setSelection,
  toSlateNode,
} from '@udecode/plate';
import { useTEditorState } from '@decipad/editor-types';
import { Tooltip } from '../../atoms';
import { p8Regular, red600 } from '../../primitives';
import { CodeResult } from '../../organisms';

const highlightStyles = css({
  borderBottom: `1px dotted ${red600.rgb}`,
  color: red600.rgb,
});

const goToDefStyles = css(p8Regular);

interface CodeVariableTooltipProps {
  type: SerializedType;
  value: Result.OneResult;
  children: ReactNode;
  defBlockId?: string | null;
  provideDefinitionLink: boolean;
}

export const CodeVariableTooltip: FC<CodeVariableTooltipProps> = ({
  type,
  value,
  children,
  defBlockId,
  provideDefinitionLink,
}): ReturnType<FC> => {
  const editor = useTEditorState();
  const goToDefinition = useCallback(() => {
    if (provideDefinitionLink && defBlockId) {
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
  }, [defBlockId, editor, provideDefinitionLink]);

  return (
    <Tooltip trigger={<span css={highlightStyles}>{children}</span>}>
      <CodeResult type={type} value={value} variant="inline" tooltip={false} />
      {provideDefinitionLink && defBlockId && (
        <a css={goToDefStyles} href={`#${defBlockId}`} onClick={goToDefinition}>
          Go to definition &rarr;
        </a>
      )}
    </Tooltip>
  );
};
