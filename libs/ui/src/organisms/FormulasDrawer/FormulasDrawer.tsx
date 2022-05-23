import { css } from '@emotion/react';
import { FC, ReactNode } from 'react';
import { cssVar } from '../../primitives';

const formulasDrawerStyles = css({
  border: `1px solid ${cssVar('strongHighlightColor')}`,
  borderRadius: '10px',
  backgroundColor: cssVar('highlightColor'),
});

interface FormulasDrawerProps {
  readonly blockId?: string;
  readonly children?: ReactNode;
}

export const FormulasDrawer = ({
  children,
}: FormulasDrawerProps): ReturnType<FC> => {
  return (
    <div>
      <section css={formulasDrawerStyles} spellCheck={false}>
        <pre>{children}</pre>
      </section>
    </div>
  );
};
