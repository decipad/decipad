import React from 'react';
import { css } from '@emotion/react';
import { useEditorBubblesContext } from '@decipad/react-contexts';

export const BubbleEditor: React.FC<{}> = () => {
  const bubbles = useEditorBubblesContext();

  if (!bubbles.editing) return null;

  return (
    <div css={bubbleEditorContainer}>
      <div css={bubbleEditorStyles}>
        <textarea css={{ width: '100%' }}>= 200 + 100 + income</textarea>
      </div>
    </div>
  );
};

const bubbleEditorContainer = css({
  backgroundColor: 'rgba(255, 0,0,0.05)',
  position: 'fixed',
  bottom: 0,
  left: 0,

  display: 'flex',
  width: '100vw',
  justifyContent: 'center',
});

const bubbleEditorStyles = css({
  backgroundColor: 'rgba(255, 0,0,0.2)',
  width: '700px',
  height: '120px',

  padding: '8px',
});
