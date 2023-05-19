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

export const LiveQueryQuery: PlateComponent = ({
  attributes,
  children,
  element,
}) => {
  const [showPrompt, setShowPrompt] = useState(false);

  assertElementType(element, ELEMENT_LIVE_QUERY_QUERY);
  console.log(element, attributes);
  const editor = useTEditorRef();

  return (
    <div {...attributes} css={element.isHidden ? hideElement : undefined}>
      {showPrompt && (
        <LiveQueryPrompt
          element={element}
          updateQueryText={(query: string) => {
            insertText(editor, query, { at: findNodePath(editor, element) });
          }}
        />
      )}
      <LiveQueryQueryUI>{children}</LiveQueryQueryUI>
      <button
        onClick={() => {
          setShowPrompt((x) => !x);
        }}
      >
        ✨
      </button>
    </div>
  );
};
