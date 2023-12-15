import styled from '@emotion/styled';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../atoms';
import { ClosableModal } from '../../organisms';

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
      <ModalSubtitle>
        <p>500 Credits</p>
        <p>$10</p>
      </ModalSubtitle>
      <p>Add 500 credits to your workspace</p>
      <Button onClick={onClickAddMore} type="primaryBrand">
        Buy Now
      </Button>
    </ClosableModal>
  );
};

const ModalSubtitle = styled.div({
  display: 'flex',
  justifyContent: 'space-between',
});
