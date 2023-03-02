import { css } from '@emotion/react';
import { FC } from 'react';
import { CodeError } from '../../atoms';

const importWrapperStyles = css({
  paddingTop: '20px',
});

interface ImportProps {
  url: string;
  error?: string;
}

export const Import: FC<ImportProps> = ({ error }) => {
  return (
    <div contentEditable={false} css={importWrapperStyles}>
      {error && <CodeError message={error} url="/docs" />}
    </div>
  );
};
