import { LiveQueryElement, LiveQueryQueryElement } from '@decipad/editor-types';
import { css } from '@emotion/react';
import { useEffect, useRef, useState } from 'react';
import { useComputer } from '@decipad/react-contexts';
import { useLiveConnectionUrl } from '../hooks/useLiveConnectionUrl';

const styles = css({
  color: 'black',
  caretColor: 'black',
  paddingLeft: 2,
  paddingRight: 2,
});

export const LiveQueryPrompt = ({
  element,
}: {
  element: LiveQueryElement | LiveQueryQueryElement;
}) => {
  const [prompt, setPrompt] = useState('');
  const inputEl = useRef<HTMLInputElement>(null);
  const computer = useComputer();
  const url = useLiveConnectionUrl(element, computer);
  // HACK to get url id
  const urlFragments = url?.split('/')!;
  const id = urlFragments[urlFragments.length - 2];

  useEffect(() => {
    inputEl.current?.focus();
  }, []);

  return (
    // Only show this once url has been found as it can't be submitted until it's found
    url ? (
      <div contentEditable={false}>
        <input
          type="text"
          placeholder="what is your prompt?"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          css={styles}
          ref={inputEl}
        />
        <button
          onClick={() => {
            // Send id and prompt off to some endpoint
          }}
        >
          Submit
        </button>
      </div>
    ) : null
  );
};
