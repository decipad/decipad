import { ReactNode } from 'react';
import { blockAlignment } from '../../styles';

interface EditorBlockProps {
  readonly blockKind: keyof typeof blockAlignment;
  readonly children: ReactNode;
}

export const EditorBlock: React.FC<EditorBlockProps> = ({
  blockKind,
  children,
}) => {
  const { spacingTop = '20px', spacingBottom = '20px' } =
    blockAlignment[blockKind];
  return (
    <div
      css={{
        padding: `${spacingTop} 0 ${spacingBottom}`,
      }}
    >
      {children}
    </div>
  );
};
