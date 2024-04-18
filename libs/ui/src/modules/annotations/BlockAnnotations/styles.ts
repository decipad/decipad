import styled from '@emotion/styled';
import { motion } from 'framer-motion';
import { cssVar, normalShadow } from 'libs/ui/src/primitives';

type AnnotationProps = {
  collapsed: boolean;
  overflowing: boolean;
  offset: number;
};

const TOP_OFFSET = 24;

export const Annotation = styled(motion.div)<AnnotationProps>(
  ({ collapsed, overflowing, offset }) => ({
    top: overflowing ? 'unset' : offset + TOP_OFFSET,
    bottom: overflowing ? 0 : 'unset',
    zIndex: collapsed ? 0 : 1,
    position: 'absolute',
    width: 320,
    right: '0',
    left: '0',
    backgroundColor: cssVar('backgroundMain'),
    border: `1px solid ${cssVar('borderDefault')}`,
    boxShadow: normalShadow,
    borderRadius: '12px',
    padding: '16px 16px 12px',
    paddingTop: collapsed ? '12px' : '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  })
);
