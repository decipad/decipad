import styled from '@emotion/styled';
import { motion } from 'framer-motion';
import {
  cssVar,
  p13Regular,
  p14Medium,
  p14Regular,
} from 'libs/ui/src/primitives';

export const Wrapper = styled(motion.div)({
  display: 'grid',
  gridTemplateColumns: '20px auto',
  gridTemplateAreas: '"avatar header" "void content"',
  alignItems: 'center',
  gap: '4px 8px',
});

export const Avatar = styled.div({
  gridArea: 'avatar',
  width: 20,
  height: 20,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: '50%',
  backgroundColor: '#fff',
});

export const Header = styled.div({
  gridArea: 'header',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  backgroundColor: '#fff',
  borderRadius: '8px',
});

export const Username = styled.span(p14Medium, {
  color: cssVar('textDefault'),
});

export const Date = styled.span(p13Regular, {
  color: cssVar('textSubdued'),
});

export const Content = styled.div(p14Regular, {
  gridArea: 'content',
});
