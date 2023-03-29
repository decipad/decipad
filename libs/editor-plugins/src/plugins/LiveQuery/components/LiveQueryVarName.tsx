import {
  ELEMENT_LIVE_QUERY_VARIABLE_NAME,
  LiveConnectionElement,
  PlateComponent,
  useTEditorRef,
} from '@decipad/editor-types';
import {
  assertElementType,
  useEnsureValidVariableName,
} from '@decipad/editor-utils';
import { useEditorChange } from '@decipad/react-contexts';
import { EditableLiveDataCaption, Tooltip } from '@decipad/ui';
import { findNodePath, getNodeString, getParentNode } from '@udecode/plate';
import { useCallback, useState } from 'react';
import { NodeEntry } from 'slate';
import { css } from '@emotion/react';

const captionWrapperStyles = css({
  display: 'flex',
  flexDirection: 'row',
  gap: '4px',
});

export const LiveQueryVarName: PlateComponent = ({
  element,
  attributes,
  children,
}) => {
  assertElementType(element, ELEMENT_LIVE_QUERY_VARIABLE_NAME);
  const editor = useTEditorRef();
  const [parent, setParent] = useState<
    NodeEntry<LiveConnectionElement> | undefined
  >();
  useEditorChange(
    setParent,
    useCallback(
      (ed) => {
        const path = findNodePath(ed, element);
        if (path) {
          return getParentNode<LiveConnectionElement>(editor, path);
        }
        return undefined;
      },
      [editor, element]
    )
  );

  // ensure var name is unique
  const tooltip = useEnsureValidVariableName(element, [parent?.[0].id]);

  const caption = (
    <div {...attributes} css={captionWrapperStyles}>
      <EditableLiveDataCaption empty={getNodeString(element).length === 0}>
        {children}
      </EditableLiveDataCaption>
    </div>
  );

  return tooltip ? (
    <Tooltip side="left" hoverOnly open trigger={caption}>
      {tooltip}
    </Tooltip>
  ) : (
    caption
  );
};
