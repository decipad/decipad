import { FC } from 'react';
import { css } from '@emotion/react';
import { Result } from '@decipad/computer';
import { CodeResult } from '@decipad/ui';

interface ResultPreviewProps {
  result?: Result.Result;
  name: string;
  setName: (n: string) => void;
}

export const ResultPreview: FC<ResultPreviewProps> = ({
  result,
  name,
  setName,
}) => {
  if (!result) {
    return <p>No result to preview...</p>;
  }

  return (
    <div css={mainStyles}>
      <input value={name} onChange={(e) => setName(e.target.value)} />
      {result ? (
        <CodeResult type={result.type} value={result.value} variant="block" />
      ) : (
        'No result'
      )}
    </div>
  );
};

const mainStyles = css({
  width: '100%',
  display: 'flex',
  flexDirection: 'column',
});
