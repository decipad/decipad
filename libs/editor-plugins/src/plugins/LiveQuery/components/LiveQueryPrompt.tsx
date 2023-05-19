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
  updateQueryText,
}: {
  element: LiveQueryElement | LiveQueryQueryElement;
  updateQueryText: (s: string) => void;
}) => {
  const [prompt, setPrompt] = useState('find all the books by Ian Flemming');
  const inputEl = useRef<HTMLInputElement>(null);
  const computer = useComputer();
  const url = useLiveConnectionUrl(element, computer);
  // HACK to get url id
  const urlFragments = url?.split('/')!;
  const id = urlFragments ? urlFragments[urlFragments.length - 2] : undefined;

  useEffect(() => {
    inputEl.current?.focus();
  }, []);

  return (
    // Only show this once url has been found as it can't be submitted until it's found
    id ? (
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
            fetch(`/api/externaldatasources/db/${id}/prompt`, {
              body: prompt,
              method: 'POST',
            })
              .then((res) => {
                return res.json();
              })
              .then((json) => {
                updateQueryText(json.completion);
              })
              .catch((err) => {
                console.log('ERROR', err);
              });
            // When it returns set the prompt to that result
          }}
        >
          Submit
        </button>
      </div>
    ) : null
  );
};
