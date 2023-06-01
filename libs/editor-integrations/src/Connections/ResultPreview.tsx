import { Result } from '@decipad/computer';
import { CodeResult, ContentEditableInput, LiveCode } from '@decipad/ui';
import { integrationBlockStyles } from 'libs/ui/src/styles/editor-layout';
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
    <div css={integrationBlockStyles}>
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
