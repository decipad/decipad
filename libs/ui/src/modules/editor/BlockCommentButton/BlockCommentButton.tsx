import { ReactNode } from 'react';
import * as Styled from './styles';
import { Chat } from 'libs/ui/src/icons';

type BlockCommentButtonProps = {
  readonly children: ReactNode;
  readonly canComment: boolean;
  readonly onComment: () => void;
};

export const BlockCommentButton: React.FC<BlockCommentButtonProps> = ({
  children,
  canComment,
  onComment,
}) => {
  if (!canComment) {
    return <>{children}</>;
  }
  return (
    <Styled.Wrapper>
      <Styled.Button onClick={onComment}>
        <Chat />
      </Styled.Button>
      {children}
    </Styled.Wrapper>
  );
};
