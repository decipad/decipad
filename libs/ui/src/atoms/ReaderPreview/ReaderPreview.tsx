import styled from '@emotion/styled';
import { componentCssVars } from '../../primitives';
import { Edit } from '../../icons';

export const ReaderPreview: React.FC = () => (
  <Wrapper>
    <InnerButton>
      <Edit transparent />
    </InnerButton>
  </Wrapper>
);

const Wrapper = styled.div({
  position: 'relative',
  display: 'flex',
  gap: '2px',
});

const InnerButton = styled.button({
  width: '32px',
  position: 'relative',
  borderTopLeftRadius: '6px',
  borderBottomLeftRadius: '6px',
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
  '&::before, &::after': {
    content: '""',
    position: 'absolute',
    right: '-12px',
    width: '12px',
    height: '8px',
    backgroundColor: 'transparent',
    transition: 'all 0.1s ease-out',
  },
  '&::before': {
    top: 0,
    borderTopLeftRadius: '6px',
    boxShadow: `-8px 0px 0px 0 ${componentCssVars(
      'ButtonPrimaryDefaultBackground'
    )}`,
  },
  '&::after': {
    bottom: 0,
    borderBottomLeftRadius: '6px',
    boxShadow: `-8px 0px 0px 0 ${componentCssVars(
      'ButtonPrimaryDefaultBackground'
    )}`,
    transition: 'all 0.1s ease-out',
  },
  svg: {
    width: '16px',
    height: '16px',
    stroke: componentCssVars('ButtonPrimaryDefaultText'),
  },
});
