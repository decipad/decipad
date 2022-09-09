import { ReactNode } from 'react';
import { blockAlignment } from '../../styles';
import { slimBlockWidth } from '../../styles/editor-layout';

interface EditorBlockProps {
  readonly blockKind: keyof typeof blockAlignment;
  readonly children: ReactNode;
}

export const EditorBlock: React.FC<EditorBlockProps> = ({
  blockKind,
  children,
}) => {
  const {
    desiredWidth = slimBlockWidth,
    spacingTop = '20px',
    spacingBottom = '20px',
  } = blockAlignment[blockKind];
  return (
    <div
      css={{
        maxWidth: desiredWidth,
        margin: '0 auto',
        padding: `${spacingTop} 0 ${spacingBottom}`,

        transform: `translateX(calc((${desiredWidth}px - ${slimBlockWidth}px) / 2))`,
      }}
    >
      {children}
    </div>
  );
};
