import styled from '@emotion/styled';
import { ANNOTATIONS_WIDTH } from 'libs/ui/src/pages/NotebookPage/styles';
import {
  cssVar,
  normalShadow,
  tabletScreenQuery,
} from 'libs/ui/src/primitives';
import { deciOverflowYStyles } from 'libs/ui/src/styles/scrollbars';

type AnnotationProps = {
  collapsed: boolean;
  offset: number;
};

export const Annotation = styled.div<AnnotationProps>(
  ({ collapsed, offset }) => [
    {
      top: offset,
      transition: 'top 0.2s',
      zIndex: collapsed ? 0 : 1,
      position: 'absolute',
      width: '100%',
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
      // maxHeight: `calc(100vh - ${offset}px + ${scroll}px - 96px)`,
      overflowX: 'hidden',

      [tabletScreenQuery]: {
        position: 'absolute',
        left: '50%',
        transform: 'translateX(-50%)',
        width: collapsed ? 'auto' : '320px',
        padding: collapsed ? '4px 8px' : '16px 16px 12px 16px',
        right: ANNOTATIONS_WIDTH + 24, // 24px padding
        top: offset,
        zIndex: 50,
      },
    },
    deciOverflowYStyles,
  ]
);
