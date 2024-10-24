import { css } from '@emotion/react';
import {
  cssVar,
  p12Medium,
  p13Regular,
  p14Medium,
  p14Regular,
} from 'libs/ui/src/primitives';

export const wrapperStyles = css({
  width: '100%',
  display: 'flex',
  flexDirection: 'column',
  gap: '12px',
  backgroundColor: cssVar('backgroundMain'),
  borderRadius: '16px',
  padding: '16px',
});

export const headerStyles = css({
  width: '100%',
  display: 'flex',
  flexDirection: 'column',
  gap: '4px',
});

export const titleStyles = css(p14Medium, {
  color: cssVar('textHeavy'),
});

export const bodyStyles = css(p13Regular, {
  color: cssVar('textSubdued'),
});

export const insightStyles = css(p12Medium, {
  display: 'flex',
  alignItems: 'center',
  gap: 4,
  padding: '5px 8px',
  backgroundColor: cssVar('backgroundDefault'),
  color: cssVar('textHeavy'),
  cursor: 'pointer',
});

export const insightIconStyles = css({
  display: 'grid',
  height: '14px',
  width: '14px',
});

export const dataPopoverStyles = css({
  padding: '8px',
  backgroundColor: cssVar('backgroundMain'),
  borderRadius: '6px',
  color: cssVar('textHeavy'),
});

export const eventDataItemStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: 4,
  padding: '8px 0',
  borderBottom: `1px solid ${cssVar('borderSubdued')}`,
});

export const eventDataItemTitleStyles = css(p14Medium, {
  color: cssVar('textHeavy'),
  display: 'flex',
  gap: 4,
});

export const eventDataItemDateStyles = css(p14Regular, {
  color: cssVar('textSubdued'),
});

export const eventDataItemMetaStyles = css(p14Medium, {
  color: cssVar('textSubdued'),
});

export const itemStyles = css({
  width: '100%',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: '8px',
});

export const aliasContainerStyles = css({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  overflow: 'hidden',
  flexGrow: 1,
});

export const aliasStyles = css(p14Regular, {
  color: cssVar('textHeavy'),
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
});

export const copyButtonStyles = css({
  display: 'flex',
  alignItems: 'center',
  padding: '4px',
  borderRadius: '4px',
  backgroundColor: 'transparent',
  color: cssVar('textSubdued'),
  cursor: 'pointer',
  flexShrink: 0,

  '&:hover': {
    backgroundColor: cssVar('backgroundDefault'),
    color: cssVar('textDefault'),
  },
});

export const copyIconStyles = css({
  display: 'grid',
  height: '14px',
  width: '14px',
  color: cssVar('textSubdued'),
});

export const actionContainerStyles = css({
  display: 'flex',
  gap: 4,
  alignItems: 'center',
});

export const insightContainerStyles = css({
  display: 'flex',
  flexDirection: 'row-reverse',
  gap: 1,
  borderRadius: '6px',
  overflow: 'hidden',
});

export const deleteButtonStyles = css({
  display: 'grid',
  height: '24px',
  width: '24px',
  padding: '5px',
  borderRadius: '6px',
  backgroundColor: cssVar('backgroundDefault'),
  color: cssVar('textHeavy'),
  cursor: 'pointer',

  '&:hover': {
    color: cssVar('textDefault'),
  },
});
