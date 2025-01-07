import styled from '@emotion/styled';
import { motion } from 'framer-motion';
import { cssVar, p13Medium, tabletScreenQuery } from 'libs/ui/src/primitives';

export const Wrapper = styled(motion.header)({
  alignItems: 'center',
  display: 'flex',
  gap: 8,
  cursor: 'pointer',
  margin: '-12px',
  padding: '12px',

  [tabletScreenQuery]: {
    gap: 4,
  },
});

export const AvatarStack = styled.div({
  display: 'flex',
  alignItems: 'center',
  gap: 4,
  flex: 1,

  [tabletScreenQuery]: {
    display: 'none',
  },
});

export const TabletIcon = styled.div({
  display: 'none',
  width: 20,
  height: 20,
  color: cssVar('textSubdued'),

  [tabletScreenQuery]: {
    display: 'flex',
    alignItems: 'center',
  },
});

export const Avatar = styled.div({
  width: 20,
  height: 20,
  ':not(:first-child)': {
    marginLeft: -12,
  },
});

export const CommentCount = styled.span(p13Medium, {
  color: cssVar('textHeavy'),

  [tabletScreenQuery]: {
    color: cssVar('textSubdued'),
  },

  '& .plural-label': {
    [tabletScreenQuery]: {
      display: 'none',
    },
  },
});

export const Caret = styled.div({
  width: 20,
  height: 20,
  flexShrink: 0,
  color: cssVar('textSubdued'),
  borderRadius: 4,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',

  svg: {
    width: 16,
    height: 16,
  },

  [tabletScreenQuery]: {
    display: 'none',
  },
});
