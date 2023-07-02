/* eslint decipad/css-prop-named-variable: 0 */
import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { ComponentProps, FC, ReactNode } from 'react';
import { cssVar, setCssVar } from '../../primitives';
import { hideOnPrint } from '../../styles/editor-layout';
import { Tooltip } from '../Tooltip/Tooltip';

interface SegmentButton {
  readonly children: ReactNode;
  readonly onClick: (event: React.MouseEvent<HTMLElement>) => void;
  readonly tooltip?: string;
  readonly testId?: string;
  readonly visible?: boolean;
  readonly disabled?: boolean;
  readonly selected?: boolean;
}

type SegmentButtonsProps = {
  readonly buttons: SegmentButton[];
  readonly lastBorder?: boolean;
} & Pick<ComponentProps<typeof Tooltip>, 'side'>;

export const SegmentButtons: FC<SegmentButtonsProps> = ({
  buttons,
  lastBorder = true,
  side = 'top',
}) => {
  // visible is undefined by default, so !== false is the right
  // thing to do.
  const visibleButtons = buttons.filter((btn) => btn.visible !== false);
  return (
    <div
      css={[
        segmentButtonsStyles,
        visibleButtons.length > 1 &&
          lastBorder && {
            '& figure:last-of-type': {
              borderLeft: `1px solid ${cssVar('borderHighlightColor')}`,
            },
          },
      ]}
    >
      {buttons.map((button, i) => {
        const {
          children,
          onClick,
          tooltip,
          testId,
          visible = true,
          disabled = false,
        } = button;
        const hasTooltip = !!tooltip;
        const trigger = (
          <figure
            role="button"
            onClick={disabled ? noop : onClick}
            key={`figure-segment-${i}`}
            data-testid={`segment-button-trigger${testId ? `-${testId}` : ''}`}
            css={[
              disabled ? segmentDisabledButtonStyle : segmentButtonStyle,
              button.selected
                ? setCssVar('currentTextColor', cssVar('strongSlashIconColor'))
                : setCssVar('currentTextColor', cssVar('weakTextColor')),
              button.selected && {
                div: { backgroundColor: cssVar('droplineBgColor') },
              },
            ]}
          >
            {children}
          </figure>
        );
        return visible ? (
          hasTooltip && !disabled ? (
            <Tooltip
              side={side}
              key={`figure-segment-tooltip-${i}`}
              trigger={trigger}
            >
              {tooltip}
            </Tooltip>
          ) : (
            trigger
          )
        ) : (
          <div
            key={`figure-segment-invisible-${i}`}
            css={{ visibility: 'hidden' }}
          />
        );
      })}
    </div>
  );
};

const segmentButtonsStyles = css(hideOnPrint, {
  display: 'flex',
  alignItems: 'center',
  borderRadius: '6px',
  padding: 1,
  border: `1px solid ${cssVar('borderColor')}`,
  backgroundColor: cssVar('tintedBackgroundColor'),
  '& svg': {
    margin: '4px',
    width: '16px',
    height: '16px',
  },
});

const segmentButtonStyle = css({
  ':hover, :focus': {
    backgroundColor: cssVar('strongHighlightColor'),
    borderRadius: 4,
  },
});

const segmentDisabledButtonStyle = css({
  cursor: 'not-allowed',
  '& svg': { ...setCssVar('currentTextColor', cssVar('strongHighlightColor')) },
});
