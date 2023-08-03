import { noop } from '@decipad/utils';
import { FC, ReactNode } from 'react';
import { componentCssVars, cssVar } from '../../primitives';
import { hideOnPrint } from '../../styles/editor-layout';
import { Tooltip } from '../Tooltip/Tooltip';
import styled from '@emotion/styled';
import { css } from '@emotion/react';

interface SegmentButton {
  readonly children: ReactNode;
  readonly onClick: (event: React.MouseEvent<HTMLElement>) => void;
  readonly tooltip?: string | ReactNode;
  readonly testId?: string;
  readonly visible?: boolean;
  readonly disabled?: boolean;
  readonly selected?: boolean;
}

type SegmentButtonsProps = {
  readonly buttons: SegmentButton[];
  readonly variant?: 'transparent' | 'darker' | 'default';
  readonly border?: boolean;
};

export const SegmentButtons: FC<SegmentButtonsProps> = ({
  buttons,
  variant = 'transparent',
  border = false,
}) => {
  return (
    <WrapperDiv variant={variant}>
      {buttons.map((button, i) => {
        const {
          children,
          onClick,
          tooltip,
          testId,
          visible = true,
          disabled = false,
          selected = false,
        } = button;

        const hasTooltip = !!tooltip;

        const trigger = (
          <FigureButton
            onClick={disabled ? noop : onClick}
            key={`figure-segment-${i}`}
            data-testid={`segment-button-trigger${testId ? `-${testId}` : ''}`}
            aria-disabled={disabled}
            variant={variant}
            selected={selected}
            border={border}
          >
            {children}
          </FigureButton>
        );

        return visible ? (
          hasTooltip && !disabled ? (
            <Tooltip
              side={variant === 'darker' ? 'bottom' : 'top'}
              key={`figure-segment-tooltip-${i}`}
              trigger={trigger}
            >
              {tooltip}
            </Tooltip>
          ) : (
            trigger
          )
        ) : (
          <div key={`figure-segment-invisible-${i}`} css={hiddenVis} />
        );
      })}
    </WrapperDiv>
  );
};

const WrapperDiv = styled.div<{ variant: SegmentButtonsProps['variant'] }>(
  (props) => ({
    display: 'flex',
    alignItems: 'center',
    borderRadius: '6px',
    gap: '6px',
    backgroundColor:
      props.variant === 'transparent'
        ? 'inherit'
        : componentCssVars('ButtonTertiaryDefaultBackground'),
  }),
  hideOnPrint
);

const FigureButton = styled.figure<{
  variant: SegmentButtonsProps['variant'];
  border: SegmentButtonsProps['border'];
  selected: boolean;
}>((props) => ({
  display: 'grid',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: '6px',
  cursor: 'pointer',
  padding: '2px',

  ...(props.border && {
    border: `1px solid ${cssVar('borderDefault')}`,
  }),

  transition: 'background 0.1s ease-in-out',

  backgroundColor:
    props.variant === 'transparent'
      ? componentCssVars('ButtonTertiaryDefaultBackground')
      : props.variant === 'darker'
      ? componentCssVars('ButtonTertiaryAltDefaultBackground')
      : cssVar('backgroundSubdued'),

  ':disabled': {
    cursor: 'not-allowed',
    backgroundColor: componentCssVars('ButtonTertiaryAltDisabledBackground'),
    color: componentCssVars('ButtonTertiaryAltDisabledText'),
  },

  ':not(:disabled)': {
    ':hover, :focus': {
      backgroundColor: componentCssVars('ButtonTertiaryAltHoverBackground'),
      color: componentCssVars('ButtonTertiaryAltHoverText'),
    },
  },
}));

const hiddenVis = css({
  visibility: 'hidden',
});
