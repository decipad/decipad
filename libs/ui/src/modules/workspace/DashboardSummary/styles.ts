import styled from '@emotion/styled';
import { cssVar, p14Bold, p14Medium, p16Medium } from 'libs/ui/src/primitives';

export const Wrapper = styled.div({
  width: '100%',
  borderRadius: 16,
  backgroundColor: cssVar('backgroundMain'),
  padding: 16,
  display: 'flex',
  flexDirection: 'column',
  gap: 16,
});

export const Header = styled.div({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
});

export const WorkspaceName = styled.p(p16Medium, {
  color: cssVar('textHeavy'),
});

export const ResourceList = styled.ul({
  display: 'flex',
  flexDirection: 'column',
  gap: 12,
  listStyle: 'none',
});

export const ResourceItem = styled.li({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 8,
});

export const ItemLabel = styled.span(p14Medium, {
  color: cssVar('textSubdued'),
});

export const ItemValue = styled.span(p14Bold, {
  color: cssVar('textSubdued'),
  textAlign: 'right',
});

export const ItemValueHighlight = styled.span(p14Bold, {
  color: cssVar('textHeavy'),
});

export const ItemButtonWrapper = styled.button(p14Bold, {
  height: 20,
  width: 20,
});
