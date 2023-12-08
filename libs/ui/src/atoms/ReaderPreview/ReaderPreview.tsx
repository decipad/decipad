import styled from '@emotion/styled';
import { componentCssVars, p12Bold, p12Regular } from '../../primitives';
import { Book, Edit } from '../../icons';
import { Tooltip } from '../Tooltip/Tooltip';

interface ReaderPreviewProps {
  readonly toggleReaderPreview: () => void;
  readonly isReaderPreview: boolean;
}

export const ReaderPreview: React.FC<ReaderPreviewProps> = ({
  toggleReaderPreview,
  isReaderPreview,
}) => (
  <Tooltip
    onClick={(e) => {
      e.preventDefault();
      e.stopPropagation();
    }}
    trigger={
      <InnerButton
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          toggleReaderPreview();
        }}
        data-testId="reader-preview-button"
        aria-selected={isReaderPreview}
      >
        {isReaderPreview ? <Book /> : <Edit transparent />}
      </InnerButton>
    }
  >
    <TextWrapper>
      {isReaderPreview ? (
        <ExplainTitle>Exit read mode</ExplainTitle>
      ) : (
        <>
          <ExplainTitle>Enter read mode</ExplainTitle>
          <Explain>See how your notebook will look to readers</Explain>
        </>
      )}
    </TextWrapper>
  </Tooltip>
);

const TextWrapper = styled.div({
  maxWidth: '150px',
  textAlign: 'center',
});

const ExplainTitle = styled.p(p12Bold, {
  color: componentCssVars('TooltipText'),
});

const Explain = styled.p(p12Regular, {
  color: componentCssVars('TooltipText'),
});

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
  '&[aria-selected="true"]': {
    backgroundColor: componentCssVars('ButtonPrimaryHoverBackground'),
    ':hover': {
      backgroundColor: componentCssVars('ButtonPrimaryDefaultBackground'),
    },
  },
});
