import {
  ELEMENT_LIVE_QUERY_QUERY,
  PlateComponent,
} from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { LiveQueryQuery as LiveQueryQueryUI } from '@decipad/ui';
import { css } from '@emotion/react';
import { LiveQueryPrompt } from './LiveQueryPrompt';
import { useState } from 'react';

const hideElement = css({
  display: 'none',
});

export const LiveQueryQuery: PlateComponent = ({
  attributes,
  children,
  element,
}) => {
  const [showPrompt, setShowPrompt] = useState(true);

  assertElementType(element, ELEMENT_LIVE_QUERY_QUERY);

  return (
    <div {...attributes} css={element.isHidden ? hideElement : undefined}>
      {showPrompt && <LiveQueryPrompt element={element} />}
      <LiveQueryQueryUI>{children}</LiveQueryQueryUI>
      <button onClick={() => setShowPrompt((x) => !x)}>✨</button>
    </div>
  );
};
