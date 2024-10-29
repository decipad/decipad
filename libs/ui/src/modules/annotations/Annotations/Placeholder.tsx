import { DragHandle } from 'libs/ui/src/icons';
import { ThumbnailChat } from 'libs/ui/src/icons/thumbnail-icons';
import { FC } from 'react';
import * as Styled from './styles';

export const Placeholder: FC = () => {
  return (
    <Styled.Placeholder>
      <Styled.PlaceholderIcon>
        <ThumbnailChat />
      </Styled.PlaceholderIcon>
      <Styled.HelperTitle>Be the first one to chat</Styled.HelperTitle>
      <Styled.HelperText>
        Click on the block{' '}
        <Styled.HelperIcon>
          <DragHandle />
        </Styled.HelperIcon>{' '}
        you want to comment on
      </Styled.HelperText>
    </Styled.Placeholder>
  );
};
