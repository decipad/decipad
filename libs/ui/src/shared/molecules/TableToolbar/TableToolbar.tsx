/* eslint decipad/css-prop-named-variable: 0 */
import { UserIconKey } from '@decipad/editor-types';
import { Height, codeBlock } from '@decipad/ui';
import { css } from '@emotion/react';
import {
  hideOnPrint,
  slimBlockWidth,
  wideBlockWidth,
} from 'libs/ui/src/styles/editor-layout';
import { AvailableSwatchColor } from 'libs/ui/src/utils';
import { FC, ReactNode } from 'react';
import * as icons from '../../../icons';
import {
  cssVar,
  display,
  getThemeColor,
  p12Medium,
  p14Regular,
  placeholderOpacity,
} from '../../../primitives';

const tableCaptionWideStyles = css({
  maxWidth: `${wideBlockWidth}px`,
});

const tableCaptionSlimStyles = css({
  maxWidth: `${slimBlockWidth}px`,
});

const tableControlStyles = css(p12Medium, hideOnPrint, {
  // Shifts whole div to the right.
  marginLeft: 'auto',
  display: 'flex',
  alignItems: 'center',
  cursor: 'pointer',
  gap: '6px',
  color: cssVar('textDefault'),
  height: Height.Bubble,
  figure: {
    height: Height.ActionButtons,
  },
});

const tableCaptionInnerStyles = css({
  alignItems: 'center',
  display: 'flex',
  justifyContent: 'space-between',
  gap: '9px',
  lineBreak: 'unset',
});

const tableIconSizeStyles = css({
  flexShrink: 0,
  display: 'grid',
  width: 16,
  height: 16,
});

const tableVarStyles = css(codeBlock.structuredVariableStyles, {
  height: '100%',
  padding: '0px 8px',
  borderRadius: '6px',
  display: 'flex',
  alignItems: 'center',
  overflowWrap: 'anywhere',
  maxWidth: '174px',
  wordBreak: 'break-word',
  whiteSpace: 'normal',
  '@media print': {
    background: 'unset',
  },
});

const tableTitleWrapperStyles = css({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
});

const placeholderStyles = css({
  cursor: 'text',
  display: 'flex',
  '&::before': {
    ...display,
    ...p14Regular,
    pointerEvents: 'none',
    content: 'attr(aria-placeholder)',
    opacity: placeholderOpacity,
  },
  lineHeight: '24px',
});

type TableToolbarProps = {
  readonly color?: AvailableSwatchColor;
  readonly isForWideTable: boolean;
  readonly icon: UserIconKey;
  readonly readOnly: boolean;
  readonly empty?: boolean;
  readonly caption: ReactNode;
  readonly iconPopover?: ReactNode;
  readonly actions: ReactNode;
};

export const TableToolbar: FC<TableToolbarProps> = ({
  readOnly,
  empty,
  actions,
  iconPopover,
  caption = 'test',
  icon = 'TableSmall',
  color = 'Perfume',
  isForWideTable = false,
}) => {
  const IconComponent = icons[icon]; // Replace 'DefaultIcon' with a default icon if needed

  return (
    <div
      css={[
        isForWideTable ? tableCaptionWideStyles : tableCaptionSlimStyles,
        { marginBottom: '8px' },
      ]}
    >
      <div css={tableCaptionInnerStyles}>
        <div
          css={[
            tableTitleWrapperStyles,
            tableVarStyles,
            {
              backgroundColor: color
                ? getThemeColor(color).Background.Subdued
                : cssVar('themeBackgroundSubdued'),
              mixBlendMode: 'luminosity',
            },
          ]}
        >
          <div
            contentEditable={false}
            css={[
              tableIconSizeStyles,
              {
                mixBlendMode: 'luminosity',
              },
            ]}
          >
            {readOnly || !iconPopover ? <IconComponent /> : iconPopover}
          </div>
          <div
            role="textbox"
            aria-roledescription="table name"
            css={[
              placeholderStyles,
              empty && {
                ':after': {
                  content: '"Name your table"',
                },
              },
              {
                color: color
                  ? getThemeColor(color).Text.Default
                  : cssVar('themeTextDefault'),
              },
            ]}
            spellCheck={false}
            contentEditable={!readOnly}
            data-testid={'table-name-input'}
          >
            {caption}
          </div>
        </div>
        <div css={[tableControlStyles, hideOnPrint]} contentEditable={false}>
          {actions}
        </div>
      </div>
    </div>
  );
};
