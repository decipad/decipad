import { css } from '@emotion/react';
import { cssVar } from 'libs/ui/src/primitives';
import { hideOnPrint } from 'libs/ui/src/styles/editor-layout';

export const wrapperContainerStyles = css({
  marginBottom: '20px',
});

export const buttonStyles = css({
  borderRadius: '6px',
  border: `1px solid ${cssVar('borderSubdued')}`,
  backgroundColor: cssVar('backgroundSubdued'),

  ':hover, :focus': {
    backgroundColor: cssVar('backgroundHeavy'),
  },
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  padding: '4px',
});

export const iconStyles = css({
  width: '12px',
});

export const constMenuMinWidth = { minWidth: '160px' };

export const plotParamsWrapperStyles = [wrapperContainerStyles, hideOnPrint];

export const menuItemWithIconOnEnd = css({
  display: 'flex',
  gap: 10,
  justifyContent: 'space-between',
});

export const iconSizeForPlotParams = { height: 16, width: 16 };
