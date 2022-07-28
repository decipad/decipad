import { ReactNode } from 'react';
import { useAutoAnimate } from '@formkit/auto-animate/react';
import { blockAlignment } from '../../styles';

interface EditorBlockProps {
  readonly blockKind: keyof typeof blockAlignment;
  readonly children: ReactNode;
}

export const EditorBlock: React.FC<EditorBlockProps> = ({
  blockKind,
  children,
}) => {
  const [animate] = useAutoAnimate<HTMLDivElement>();
  const { desiredWidth } = blockAlignment[blockKind];
  return (
    <div
      css={{
        maxWidth: desiredWidth,
        margin: 'auto',

        display: 'grid',
      }}
      ref={animate}
    >
      {children}
    </div>
  );
};
