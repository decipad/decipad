import styled from '@emotion/styled';
import {
  cssVar,
  p13Medium,
  p14Medium,
  tabletScreenQuery,
} from 'libs/ui/src/primitives';

export const Container = styled.div({
  width: '100%',
  position: 'relative',
  borderRadius: 16,
  border: `1px solid ${cssVar('borderSubdued')}`,
  display: 'flex',

  alignItems: 'center',
  justifyContent: 'center',
});

export const Placeholder = styled.div({
  padding: 16,
  maxWidth: 200,
  textAlign: 'center',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 4,
  [tabletScreenQuery]: {
    display: 'none',
  },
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
