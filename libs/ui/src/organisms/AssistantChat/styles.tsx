import { css } from '@emotion/react';
import {
  componentCssVars,
  cssVar,
  p14Medium,
  p14Regular,
} from '../../primitives';
import { deciOverflowYStyles } from '../../styles/scrollbars';

export const chatWrapper = css({
  position: 'relative',
  display: 'grid',
  overflow: 'hidden',
  gridTemplateRows: 'auto 44px',
  height: '100%',
  width: '100%',
  backgroundColor: cssVar('backgroundDefault'),
  gap: 2,
});

export const messageListWrapper = css(
  {
    position: 'relative',
    overflowX: 'hidden',
    width: 640,
    height: '100%',
    display: 'flex',
    flexDirection: 'column-reverse',
    backgroundColor: componentCssVars('AIAssistantBackgroundColor'),
  },
  deciOverflowYStyles
);

export const messageList = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 8,
  padding: '8px 0px',
  width: '100%',
});

export const userMessageWrapper = css({
  display: 'flex',
  padding: '4px 20px',
  width: '100%',
  gap: 6,
  backgroundColor: componentCssVars('AIAssistantElevationColor'),
});

export const userMessageAvatar = css({
  width: 28,
  height: 28,
  margin: '2px 0px',
  borderRadius: '50%',
  backgroundColor: componentCssVars('AIAssistantTextColor'),
  flexShrink: 0,
});

export const userMessageContent = css(p14Regular, {
  lineHeight: '20px',
  padding: '0px 6px',
  color: componentCssVars('AIAssistantTextColor'),

  '& p': {
    padding: 6,
    margin: 0,
  },
});

export const aiMessageWrapper = css({
  display: 'flex',
  padding: '4px 20px',
  width: '100%',
  gap: 6,
});

export const aiMessageAvatar = css({
  width: 28,
  height: 28,
  margin: '2px 0px',
  borderRadius: '50%',
  backgroundColor: componentCssVars('AIAssistantHighlightColor'),
  flexShrink: 0,
});

export const aiMessageContent = css(p14Regular, {
  width: '100%',
  lineHeight: '20px',
  padding: '0px 6px',
  color: componentCssVars('AIAssistantTextColor'),

  '& p': {
    padding: 6,
    margin: 0,
  },
  '& p:has(code)': {
    ...p14Medium,
    width: '100%',
    backgroundColor: componentCssVars('AIAssistantCodeBackgroundColor'),
    borderRadius: 8,
    color: componentCssVars('AIAssistantHighlightColor'),
  },

  '& ul': {
    listStyle: 'disc',
    margin: 0,
    padding: '0px 0px 0px 20px',
  },

  '& ul li': {
    padding: 6,
    margin: 0,
  },
});

export const inputWrapper = css({
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '100%',
  height: 44,
  backgroundColor: componentCssVars('AIAssistantElevationColor'),
});

export const input = css(p14Regular, {
  width: '100%',
  height: '100%',
  lineHeight: '20px',
  padding: '0px 24px',
  border: 'none',
  outline: 'none',
  backgroundColor: componentCssVars('AIAssistantElevationColor'),
  color: componentCssVars('AIAssistantTextColor'),

  '&::placeholder': {
    color: componentCssVars('AIAssistantTextSubduedColor'),
  },
});

export const submitButton = css({
  position: 'absolute',
  right: 12,
  height: 24,
  width: 24,
  borderRadius: 6,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: componentCssVars('AIAssistantHighlightColor'),
  border: 'none',
  outline: 'none',
  cursor: 'pointer',
  color: componentCssVars('AIAssistantTextColor'),

  '& svg': {
    width: 16,
    height: 16,

    '& path': {
      stroke: componentCssVars('AIAssistantTextColor'),
    },
  },
});
