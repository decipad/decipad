import styled from '@emotion/styled';
import { cssVar, p14Medium } from 'libs/ui/src/primitives';

type WrapperProps = {
  extendedView: boolean;
};

export const Wrapper = styled.form<WrapperProps>(({ extendedView }) => ({
  display: 'grid',
  gridTemplateColumns: 'auto 20px',
  alignItems: 'end',
  gridTemplateAreas: extendedView
    ? '"input input" "void submit"'
    : '"input submit"',
}));

export const Textarea = styled.textarea(p14Medium, {
  gridArea: 'input',
  zIndex: 1,
  lineHeight: '20px',
  padding: 0,
  border: 'none',
  outline: 'none',
  resize: 'none',
  color: cssVar('textHeavy'),
  backgroundColor: 'transparent',

  '&::placeholder': {
    color: cssVar('textSubdued'),
  },
});

export const SubmitButton = styled.button({
  height: 20,
  width: 20,
  gridArea: 'submit',
  color: cssVar('textDefault'),
  display: 'grid',

  '&:hover': {
    color: cssVar('textHeavy'),
  },

  '&:disabled': {
    color: cssVar('textDisabled'),
  },

  '& > svg': {
    height: '100%',
    width: '100%',
  },
});
