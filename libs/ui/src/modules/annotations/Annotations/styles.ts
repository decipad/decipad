import styled from '@emotion/styled';
import {
  cssVar,
  p13Medium,
  p14Medium,
  tabletScreenQuery,
} from 'libs/ui/src/primitives';
import { deciOverflowYStyles } from 'libs/ui/src/styles/scrollbars';

export const AnnotationContainer = styled.div(
  {
    position: 'relative',
    overflowX: 'hidden',
    width: 400,
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    padding: '16px 8px 16px 16px',
    borderRadius: 16,

    [tabletScreenQuery]: {
      position: 'absolute',
      right: 0,
      zIndex: 50,
      background: cssVar('backgroundMain'),
      border: `solid 1px ${cssVar('borderDefault')}`,
      borderRight: 'none',
      boxShadow: `0px 2px 24px -4px rgba(0, 0, 0, 0.08)`,
      padding: 0,
    },
  },
  deciOverflowYStyles
);

export const Placeholder = styled.div({
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 4,
  padding: '32px 48px 64px',
  textAlign: 'center',
});

export const PlaceholderIcon = styled.div({
  width: 40,
  height: 40,
  borderRadius: 8,
  backgroundColor: cssVar('backgroundDefault'),
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  marginBottom: 8,

  '& > svg': {
    height: '100%',
    width: '100%',
  },
});

export const HelperTitle = styled.p(p14Medium, {
  color: cssVar('textHeavy'),
});

export const HelperText = styled.p(p13Medium, {
  color: cssVar('textSubdued'),
});

export const HelperIcon = styled.span({
  display: 'inline-block',
  width: 12,
  height: 12,
  verticalAlign: '-10%',
  backgroundColor: cssVar('backgroundHeavy'),
  color: cssVar('textDefault'),
  borderRadius: 4,
});
