import styled from '@emotion/styled';
import { motion } from 'framer-motion';
import { cssVar, p13Medium } from 'libs/ui/src/primitives';

export const Wrapper = styled(motion.header)({
  alignItems: 'center',
  display: 'grid',
  gridTemplateColumns: 'min-content auto 20px',
  gap: 8,
});

export const AvatarStack = styled.div({
  display: 'flex',
  alignItems: 'center',
  gap: 4,
  flex: 1,
});

export const Avatar = styled.div({
  width: 20,
  height: 20,
  ':not(:first-child)': {
    marginRight: -4,
  },
});

export const CommentCount = styled.span(p13Medium, {
  color: cssVar('textHeavy'),
});

export const Caret = styled.div({
  width: 20,
  height: 20,
  flexShrink: 0,
  color: cssVar('textSubdued'),
  backgroundColor: cssVar('backgroundDefault'),
  borderRadius: 4,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',

  svg: {
    width: 16,
    height: 16,
  },
});
