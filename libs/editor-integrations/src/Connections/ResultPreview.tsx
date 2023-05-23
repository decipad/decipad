import { useConnectionStore } from '@decipad/react-contexts';
import { CodeResult } from '@decipad/ui';
import { FC } from 'react';

export const ResultPreview: FC = () => {
  const result = useConnectionStore((state) => state.resultPreview);

  if (!result) {
    return <p>No result to preview...</p>;
  }

  return (
    <CodeResult type={result?.type} value={result?.value} variant="block" />
  );
};
