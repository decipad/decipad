import styled from '@emotion/styled';
import { componentCssVars } from '../../primitives';
import { Book, Edit } from '../../icons';

interface ReaderPreviewProps {
  readonly toggleReaderPreview: () => void;
  readonly isReaderPreview: boolean;
}

export const ReaderPreview: React.FC<ReaderPreviewProps> = ({
  toggleReaderPreview,
  isReaderPreview,
}) => (
  <InnerButton
    onClick={(e) => {
      e.preventDefault();
      e.stopPropagation();
      toggleReaderPreview();
    }}
    data-testId="reader-preview-button"
  >
    {isReaderPreview ? <Book /> : <Edit transparent />}
  </InnerButton>
);

const InnerButton = styled.button({
  width: '32px',
  position: 'relative',
  borderTopLeftRadius: '8px',
  borderBottomLeftRadius: '8px',
  backgroundColor: componentCssVars('ButtonPrimaryDefaultBackground'),
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  transition: 'all 0.1s ease-out',
  ':hover': {
    backgroundColor: componentCssVars('ButtonPrimaryHoverBackground'),
    '&::before, &::after': {
      boxShadow: `-8px 0px 0px 0 ${componentCssVars(
        'ButtonPrimaryHoverBackground'
      )}`,
    },
  },
  svg: {
    width: '16px',
    height: '16px',
    stroke: componentCssVars('ButtonPrimaryDefaultText'),
  },
});
