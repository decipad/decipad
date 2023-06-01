import { Result } from '@decipad/computer';
import { CodeResult, ContentEditableInput, LiveCode } from '@decipad/ui';
import { css } from '@emotion/react';
import { FC } from 'react';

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
    return <p>No results to preview</p>;
  }

  return (
    <div css={mainStyles}>
      <LiveCode>
        <ContentEditableInput
          value={name}
          onChange={(newValue) => {
            setName(newValue);
          }}
        />
      </LiveCode>
      <div>
        {result ? (
          <CodeResult type={result.type} value={result.value} variant="block" />
        ) : (
          'No result'
        )}
      </div>
    </div>
  );
};

const mainStyles = css({
  width: '100%',
  display: 'flex',
  flexDirection: 'column',
  ' div > span': {
    maxWidth: 'unset',
    overflow: 'initial',
    whiteSpace: 'normal',
  },
});
