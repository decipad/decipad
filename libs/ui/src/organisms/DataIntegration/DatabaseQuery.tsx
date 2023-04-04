import { FC } from 'react';
import { css } from '@emotion/react';
import { inputStyles, MessageBlock } from '.';
import { Sparkles, Warning } from '../../icons';
import { p13Medium } from '../../primitives';

interface DatabaseQueryProps {
  query: string;
  setQuery: (q: string) => void;

  state?: 'error' | 'sucess';
  errorMessage?: string;
}

export const DatabaseQuery: FC<DatabaseQueryProps> = ({
  query,
  setQuery,

  state,
  errorMessage,
}) => {
  return (
    <div css={wrapperStyles}>
      <MessageBlock
        type="success"
        icon={<Sparkles />}
        title="MYSQL Connection active"
      />
      <textarea
        css={[inputStyles, textareaStyles]}
        rows={4}
        placeholder="SELECT * FROM users ..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {state === 'error' ? (
        <MessageBlock
          type="error"
          icon={<Warning />}
          title="Query Error:"
          message=""
        />
      ) : (
        <MessageBlock
          type="warning"
          icon={<Warning />}
          title="Current Data Import Limits:"
          message={errorMessage ?? 'An error has occured.'}
        />
      )}
    </div>
  );
};

const wrapperStyles = css({
  width: '100%',

  display: 'flex',
  flexDirection: 'column',
  gap: '20px',
});

const textareaStyles = css(p13Medium, {
  fontFamily: 'monospace',
  resize: 'none',
  paddingTop: '12px',
  paddingBottom: '12px',
});
