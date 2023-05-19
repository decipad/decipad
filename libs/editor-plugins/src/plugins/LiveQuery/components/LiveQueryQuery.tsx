import {
  ELEMENT_LIVE_QUERY_QUERY,
  PlateComponent,
  useTEditorRef,
} from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { LiveQueryQuery as LiveQueryQueryUI } from '@decipad/ui';
import { css } from '@emotion/react';
import { LiveQueryPrompt } from './LiveQueryPrompt';
import { useState } from 'react';
import { insertText, findNodePath } from '@udecode/plate';

const hideElement = css({
  display: 'none',
});

const aiButton = css({
  border: 'solid 1px white',
  padding: 5,
  marginBottom: 5,
  borderRadius: 3,
});

export const LiveQueryQuery: PlateComponent = ({
  attributes,
  children,
  element,
}) => {
  const [showPrompt, setShowPrompt] = useState(false);

  assertElementType(element, ELEMENT_LIVE_QUERY_QUERY);
  const editor = useTEditorRef();

  return (
    <div {...attributes} css={element.isHidden ? hideElement : undefined}>
      <button
        css={aiButton}
        onClick={() => {
          setShowPrompt((x) => !x);
        }}
      >
        ✨
      </button>
      {showPrompt && (
        <LiveQueryPrompt
          element={element}
          updateQueryText={(query: string) => {
            insertText(editor, query, { at: findNodePath(editor, element) });
          }}
        />
      )}
      <LiveQueryQueryUI>{children}</LiveQueryQueryUI>
    </div>
  );
};
