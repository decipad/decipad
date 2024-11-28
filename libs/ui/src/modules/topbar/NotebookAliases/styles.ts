import { css } from '@emotion/react';
import styled from '@emotion/styled';
import * as Accordion from '@radix-ui/react-accordion';
import {
  componentCssVars,
  cssVar,
  p12Medium,
  p12Regular,
  p13Medium,
  p13Regular,
  p14Medium,
  p14Regular,
} from 'libs/ui/src/primitives';
import {
  deciOverflowXStyles,
  defaultScrollbarWidth,
} from 'libs/ui/src/styles/scrollbars';

export const AliasesWrapper = styled.div(
  {
    width: '100%',
    height: 'fit-content',
    maxHeight: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    backgroundColor: cssVar('backgroundMain'),
    borderRadius: '16px',
    padding: `16px calc(16px - ${defaultScrollbarWidth}px) 16px 16px `,
    transition: 'max-height 0.2s ease-out',
    scrollbarGutter: 'stable',
  },
  deciOverflowXStyles
);

export const Header = styled.div({
  width: '100%',
  display: 'flex',
  flexDirection: 'column',
  gap: '4px',
});

export const Title = styled.p(p14Medium, {
  color: cssVar('textHeavy'),
});

export const Body = styled.p(p13Regular, {
  color: cssVar('textSubdued'),
});

export const CopyButton = styled.div({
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
  backgroundColor: cssVar('backgroundDefault'),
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
    backgroundColor: cssVar('backgroundDefault'),
  },
});

export const StyledHeaderContainer = styled.div({
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  gap: '8px',
  width: '100%',
  padding: '8px',
  borderRadius: 6,
  justifyContent: 'space-between',
  userSelect: 'none',

  '& > *': {
    display: 'flex',
    alignItems: 'center',
  },

  '& > span': {
    flex: 1,
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },

  '&:hover': {
    backgroundColor: cssVar('backgroundDefault'),
  },

  '[data-state="open"] &': {
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
  },
});

export const StyledHeader = styled(Accordion.Header)(p12Medium, {
  display: 'flex',
  alignItems: 'center',
  flex: 1,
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
    display: 'none',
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
  width: '20px',
  height: '20px',
});

export const EventDataItem = styled.div({
  display: 'flex',
  flexDirection: 'column',
  gap: 4,
  padding: '8px 0',
});

export const EventDataTitle = styled.p(p14Medium, {
  color: cssVar('textHeavy'),
  display: 'flex',
  alignItems: 'center',
  width: '100%',
  gap: '4px',

  '& > span:first-of-type': {
    flex: 1,
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
});

export const EventDataDate = styled.span(p14Regular, {
  color: cssVar('textSubdued'),
  whiteSpace: 'nowrap',
  marginLeft: '8px',
});

export const EventDataMeta = styled.p(p14Medium, {
  color: cssVar('textSubdued'),
});

export const Item = styled.div({
  width: '100%',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: '8px',
});

export const AliasContainer = styled.div({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  overflow: 'hidden',
  flexGrow: 1,
});

export const Alias = styled.span(p14Regular, {
  color: cssVar('textHeavy'),
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
});

export const ActionContainer = styled.div({
  display: 'flex',
  gap: 4,
  alignItems: 'center',
});

export const InsightContainer = styled.div({
  display: 'flex',
  flexDirection: 'row-reverse',
  gap: 1,
  borderRadius: '6px',
  overflow: 'hidden',
});

export const Insight = styled.div(p12Medium, {
  display: 'flex',
  alignItems: 'center',
  gap: 4,
  padding: '5px 8px',
  backgroundColor: cssVar('backgroundDefault'),
  color: cssVar('textHeavy'),
  cursor: 'pointer',
});

export const InsightIcon = styled.span({
  display: 'grid',
  height: '14px',
  width: '14px',
});

export const DeleteButton = styled.button({
  display: 'grid',
  height: '24px',
  width: '24px',
  padding: '5px',
  borderRadius: '6px',
  backgroundColor: cssVar('backgroundDefault'),
  color: cssVar('textHeavy'),
  cursor: 'pointer',
  border: 'none',

  '&:hover': {
    color: cssVar('textDefault'),
  },
});

export const RoundedIcon = styled.div({
  width: '16px',
  height: '16px',

  '& > svg': {
    width: '100%',
    height: '100%',
  },
});

export const eventTitleContainerStyles = css({
  display: 'flex',
});

export const infoIconStyles = css({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: cssVar('textSubdued'),
  cursor: 'help',
  '& > svg': {
    width: '100%',
    height: '100%',
  },
  '&:hover': {
    color: cssVar('textDefault'),
  },
});

export const tooltipTitleStyles = css(p13Medium, {
  color: componentCssVars('TooltipText'),
  marginBottom: '4px',
});

export const tooltipContentStyles = css(p12Regular, {
  color: componentCssVars('TooltipTextSecondary'),
  display: 'flex',
  flexDirection: 'column',
  gap: '4px',
});
