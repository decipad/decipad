import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { FC, PropsWithChildren } from 'react';
import * as icons from '../../icons';
import { cssVar, display, p16Bold, setCssVar } from '../../primitives';
import { blockAlignment } from '../../styles';
import { AvailableSwatchColor, UserIconKey } from '../../utils';
import { IconPopover } from '../IconPopover/IconPopover';

const tableTitleWrapper = css({
  alignItems: 'center',
  display: 'flex',
  gap: '9px',
  padding: `${blockAlignment.editorTable.paddingTop} 0 12px 0`,
  lineBreak: 'unset',
});

const tableIconSizeStyles = css({
  display: 'grid',
  width: '16px',
  height: '16px',
});

const placeholderStyles = css(p16Bold, {
  cursor: 'text',

  // overlap content (blinking caret) and placeholder
  display: 'grid',
  '> span, ::before': {
    gridArea: '1 / 1',
  },

  '&::before': {
    ...display,
    ...p16Bold,
    ...setCssVar('currentTextColor', cssVar('weakTextColor')),
    pointerEvents: 'none',
    content: 'attr(aria-placeholder)',
    opacity: 0.5,
  },
});

const editableTableCaptionStyles = css(p16Bold);
type EditableTableCaptionProps = PropsWithChildren<{
  empty?: boolean;
  icon?: UserIconKey;
  color?: AvailableSwatchColor;
  onChangeColor?: (color: string) => void;
  onChangeIcon?: (icon: string) => void;
}>;

export const EditableTableCaption: FC<EditableTableCaptionProps> = ({
  empty,
  children,
  icon = 'Table' as UserIconKey,
  color = 'Catskill' as AvailableSwatchColor,
  onChangeColor = noop,
  onChangeIcon = noop,
}) => {
  const Icon = icons[icon];
  return (
    <div css={tableTitleWrapper}>
      <div contentEditable={false} css={tableIconSizeStyles}>
        <IconPopover
          color={color}
          onChangeIcon={onChangeIcon}
          trigger={
            <div>
              <Icon />
            </div>
          }
          onChangeColor={onChangeColor}
        />
      </div>
      <div
        // eslint-disable-next-line jsx-a11y/aria-props
        aria-role="caption"
        aria-placeholder={empty ? 'TableName' : ''}
        css={[editableTableCaptionStyles, placeholderStyles]}
      >
        {children}
      </div>
    </div>
  );
};
