import { ThumbnailNotebooks } from 'libs/ui/src/icons/thumbnail-icons';
import { FC } from 'react';
import * as Styled from './styles';

export const EmptyPlaceholder: FC = () => {
  return (
    <Styled.Placeholder>
      <Styled.PlaceholderIcon>
        <ThumbnailNotebooks />
      </Styled.PlaceholderIcon>
      <Styled.HelperTitle>No visitors yet</Styled.HelperTitle>
      <Styled.HelperText>No one has visited your link yet</Styled.HelperText>
    </Styled.Placeholder>
  );
};
