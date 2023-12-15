import { css } from '@emotion/react';
import styled from '@emotion/styled';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../atoms';
import { ClosableModal } from '../../organisms';
import { cssVar, p14Regular, p18Medium } from '../../primitives';

type AddMoreCreditsModalProps = {
  onClickAddMore?: () => void;
  closeHref: string;
};

export const AddMoreCreditsModal: React.FC<AddMoreCreditsModalProps> = ({
  onClickAddMore,
  closeHref,
}) => {
  const navigate = useNavigate();

  return (
    <ClosableModal
      title="Add AI Credits"
      Heading="h2"
      closeAction={() => navigate(closeHref)}
    >
      <ModalWrapper>
        <ModalSubtitle>
          <p>500 Credits</p>
          <p>$10</p>
        </ModalSubtitle>
        <p css={p14Regular}>Add 500 credits to your workspace</p>
        <Button
          onClick={onClickAddMore}
          type="primaryBrand"
          styles={buyNowButtonStyles}
        >
          Buy Now
        </Button>
      </ModalWrapper>
    </ClosableModal>
  );
};

const ModalSubtitle = styled.div(p18Medium, {
  display: 'flex',
  justifyContent: 'space-between',
  marginBottom: '8px',
});

const ModalWrapper = styled.div({
  borderRadius: '12px',
  border: `1px solid ${cssVar('borderSubdued')}`,
  padding: '20px',
});

const buyNowButtonStyles = css({
  marginTop: '16px',
  width: '100%',
});
