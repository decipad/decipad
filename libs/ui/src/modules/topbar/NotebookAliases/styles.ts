import { css } from '@emotion/react';
import styled from '@emotion/styled';
import * as Accordion from '@radix-ui/react-accordion';
import {
  cssVar,
  p12Medium,
  p13Medium,
  p13Regular,
  p14Medium,
  p14Regular,
} from 'libs/ui/src/primitives';
import { deciOverflowXStyles } from 'libs/ui/src/styles/scrollbars';

export const aliasesWrapperStyles = css(
  {
    width: '100%',
    height: 'fit-content',
    maxHeight: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    backgroundColor: cssVar('backgroundMain'),
    borderRadius: '16px',
    padding: '16px',
    transition: 'max-height 0.2s ease-out',
  },
  deciOverflowXStyles
);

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

export const eventDataItemStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: 4,
  padding: '8px 0',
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

export const eventGroupHeaderStyles = css({});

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

export const Placeholder = styled.div({
  width: '100%',
  textAlign: 'center',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 4,
  borderRadius: 16,
  padding: '32px 48px',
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

export const StyledAccordion = styled(Accordion.Root)({
  padding: '8px 0',
  width: '100%',
});

export const StyledItem = styled(Accordion.Item)({
  borderRadius: 6,
  marginBottom: '8px',

  '&:last-child': {
    marginBottom: 0,
  },

  '&[data-state="open"]': {
    backgroundColor: cssVar('backgroundHeavy'),
  },
});

export const StyledHeaderContainer = styled.div({
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  gap: '8px',
  width: '100%',
  padding: '12px 16px',
  borderRadius: 6,
  justifyContent: 'space-between',
  userSelect: 'none',

  '& > span': {
    flex: 1,
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },

  '&:hover': {
    backgroundColor: cssVar('backgroundHeavy'),
  },

  '[data-state="open"] &': {
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
  },
});

export const StyledHeader = styled(Accordion.Header)({
  all: 'unset',
  display: 'flex',
});

export const StyledTrigger = styled(Accordion.Trigger)(p14Medium, {
  display: 'inline-flex',
  padding: 0,
  margin: 0,
  background: 'none',
  border: 'none',
  cursor: 'pointer',
});

export const StyledContent = styled(Accordion.Content)({
  overflow: 'hidden',
  borderBottomLeftRadius: 6,
  borderBottomRightRadius: 6,
  padding: '0 16px',

  '&[data-state="open"]': {
    animation: 'slideDown 200ms cubic-bezier(0.87, 0, 0.13, 1)',
  },

  '&[data-state="closed"]': {
    animation: 'slideUp 200ms cubic-bezier(0.87, 0, 0.13, 1)',
  },
});

export const AccordionChevron = styled.div({
  display: 'grid',
  height: '14px',
  width: '14px',
  flexShrink: 0,
  minWidth: 'fit-content',
  transition: 'transform 200ms',
  '[data-state=open] &': {
    transform: 'rotate(-90deg)',
  },
});

export const AvatarContainer = styled.div({
  width: '28px',
  height: '28px',
});
