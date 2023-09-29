import { css } from '@emotion/react';
import {
  code,
  componentCssVars,
  cssVar,
  p12Medium,
  p13Regular,
  p14Regular,
} from '../../primitives';
import { deciOverflowYStyles } from '../../styles/scrollbars';

export const chatWrapper = css({
  position: 'relative',
  display: 'grid',
  overflow: 'hidden',
  gridTemplateRows: '44px auto 44px',
  height: '100%',
  width: '100%',
  backgroundColor: cssVar('backgroundDefault'),
  gap: 2,
});

export const assistantHeaderWrapper = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '0px 20px',
  width: '100%',
  height: 44,
  backgroundColor: componentCssVars('AIAssistantElevationColor'),
});

export const assistantHeaderTitle = css(p14Regular, {
  margin: 0,
  color: componentCssVars('AIAssistantTextColor'),
});

export const assistantHeaderButton = css(p12Medium, {
  height: 24,
  padding: '1px 8px 0px',
  borderRadius: 6,
  border: `1px solid ${componentCssVars('AIAssistantTextSubduedColor')}`,
  backgroundColor: componentCssVars('AIAssistantBackgroundColor'),
  color: componentCssVars('AIAssistantTextSubduedColor'),
  cursor: 'pointer',

  '&:hover': {
    borderColor: componentCssVars('AIAssistantTextColor'),
    color: componentCssVars('AIAssistantTextColor'),
    zIndex: 1,
  },

  '&:active': {
    borderColor: componentCssVars('AIAssistantHighlightColor'),
    color: componentCssVars('AIAssistantHighlightColor'),
  },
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
  gap: 2,
  padding: '8px 0px',
  width: '100%',
});

export const userMessageWrapper = css({
  display: 'flex',
  padding: '8px 20px',
  width: '100%',
  gap: 6,
  backgroundColor: componentCssVars('AIAssistantElevationColor'),
});

export const userMessageAvatar = css({
  width: 28,
  height: 28,
  margin: '2px 0px',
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
  padding: '8px 20px',
  width: '100%',
  gap: 6,
});

export const aiMessageAvatar = css({
  width: 28,
  height: 28,
  margin: '8px 0px 2px',
  padding: 4,
  borderRadius: '50%',
  backgroundColor: componentCssVars('AIAssistantHighlightColor'),
  flexShrink: 0,

  '& svg': {
    width: 20,
    height: 20,

    '& path': {
      stroke: componentCssVars('AIAssistantTextColor'),
    },
  },
});

export const aiMessageContent = css(p14Regular, {
  position: 'relative',
  width: '100%',
  lineHeight: '20px',
  padding: '6px',
  borderRadius: 8,
  color: componentCssVars('AIAssistantTextColor'),

  '& p': {
    padding: 6,
    margin: 0,
  },
  '& pre': {
    ...code,
    padding: 6,
    margin: 0,
    width: '100%',
    backgroundColor: componentCssVars('AIAssistantCodeBackgroundColor'),
    borderRadius: 8,
    color: componentCssVars('AIAssistantHighlightColor'),

    '& code': {
      padding: 0,
      whiteSpace: 'pre-wrap',
      wordBreak: 'break-word',
    },
  },

  '& code': {
    ...code,
    padding: '0.5px 4px 1.5px',
    backgroundColor: componentCssVars('AIAssistantCodeBackgroundColor'),
    borderRadius: 4,
    color: componentCssVars('AIAssistantHighlightColor'),
  },

  '& ul': {
    listStyle: 'disc',
    margin: 0,
    padding: '0px 0px 0px 20px',
  },

  '& ol': {
    listStyle: 'decimal',
    margin: 0,
    padding: '0px 0px 0px 20px',
  },

  '& ul li, & ol li': {
    padding: 0,
    margin: '6px 12px',
  },

  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: -48,
    width: 48,
    height: '100%',
  },

  '&:hover': {
    boxShadow: `0px 0px 0px 2px ${componentCssVars(
      'AIAssistantHighlightColor'
    )}`,

    '& button': {
      visibility: 'visible',
    },
  },
});

export const aiMessageButtons = css({
  display: 'flex',
  gap: 6,
  padding: '6px',
  width: '100%',
});

export const aiMessageButtonGroup = css({
  display: 'flex',

  '& button': {
    margin: '0px -1px',

    '&:first-of-type': {
      borderRadius: '6px 0px 0px 6px',
    },
    '&:last-of-type': {
      borderRadius: '0px 6px 6px 0px',
    },
  },
});

export const aiMessageButton = css(p12Medium, {
  height: 24,
  padding: '1px 8px 0px',
  borderRadius: 6,
  border: `1px solid ${componentCssVars('AIAssistantTextSubduedColor')}`,
  backgroundColor: componentCssVars('AIAssistantBackgroundColor'),
  color: componentCssVars('AIAssistantTextSubduedColor'),
  cursor: 'pointer',

  '&:hover': {
    borderColor: componentCssVars('AIAssistantTextColor'),
    color: componentCssVars('AIAssistantTextColor'),
    zIndex: 1,
  },

  '&:active': {
    borderColor: componentCssVars('AIAssistantHighlightColor'),
    color: componentCssVars('AIAssistantHighlightColor'),
  },

  '&:disabled': {
    backgroundColor: componentCssVars('AIAssistantElevationColor'),
    cursor: 'not-allowed',
    pointerEvents: 'none',
  },
});

export const aiMessageInsertButton = css({
  position: 'absolute',
  top: '50%',
  transform: 'translateY(-50%)',
  left: -28,
  height: 28,
  width: 28,
  borderRadius: '6px 0px 0px 6px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: componentCssVars('AIAssistantHighlightColor'),
  border: 'none',
  outline: 'none',
  cursor: 'pointer',
  color: componentCssVars('AIAssistantTextColor'),
  visibility: 'hidden',

  '& svg': {
    width: 20,
    height: 20,

    '& path': {
      stroke: componentCssVars('AIAssistantTextColor'),
    },
  },
});

export const tooltipText = css(p13Regular, {
  margin: 0,
  color: componentCssVars('AIAssistantTextColor'),
  textAlign: 'center',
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
