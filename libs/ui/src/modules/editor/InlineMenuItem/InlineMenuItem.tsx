/* eslint decipad/css-prop-named-variable: 0 */
import {
  useCurrentWorkspaceStore,
  useNotebookMetaData,
} from '@decipad/react-contexts';
import { useWindowListener } from '@decipad/react-utils';
import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import styled from '@emotion/styled';
import { motion } from 'framer-motion';
import { Button } from 'libs/ui/src/shared';
import { FC, ReactNode, useCallback, useRef } from 'react';
import { cssVar, p12Regular, p14Medium } from '../../../primitives';
import { soonStyles } from '../../../styles/menu';
import { useCancelingEvent } from '../../../utils';

type TextStylesProps = {
  isFeatureAvailableForCurrentPlan?: boolean | '';
};

const TextStyles = styled(motion.div)<TextStylesProps>((props) => [
  {
    display: 'grid',
    textAlign: 'start',
    rowGap: '2px',
    maxWidth: !props.isFeatureAvailableForCurrentPlan ? '120px' : 'inherit',
  },
]);

const TextWrapperStyles = styled.div({
  display: 'flex',
  gap: '10px',
});

const inlineMenuStyles = css({
  display: 'grid',
  alignItems: 'center',
  gridTemplateColumns: 'auto 1fr',
  columnGap: '12px',

  clipPath: 'inset(-8px -8px -8px -8px round 8px)',
  ':hover, &[data-focused="true"]': {
    backgroundColor: cssVar('backgroundAccent'),
    boxShadow: `0px 0px 0px 8px ${cssVar('backgroundAccent')}`,
  },
});

const iconStyles = css({
  width: '40px',
  height: '40px',
  display: 'grid',
  borderRadius: 8,
});

const inlineStyles = css({
  display: 'flex',
  gap: '8px',
});

const titleStyles = css(p14Medium, { color: cssVar('textTitle') });
const descriptionStyles = css(p12Regular);

interface InlineMenuItemProps {
  readonly icon: ReactNode;
  readonly title: string;
  readonly description: string;
  readonly enabled: boolean;
  readonly hidden?: boolean;
  /**
   * Unfortunately, we cannot use real browser focus for this menu since we need the editor to stay focused.
   * Even a "switching focus back and forth on key presses" does not work well enough because Slate tends to lose selection state on blur.
   */
  readonly focused?: boolean;
  readonly onExecute?: () => void;
  readonly 'data-testid'?: string;
  readonly restrictToPlans?: string[];
}
export const InlineMenuItem = ({
  icon,
  title,
  description,
  enabled,
  focused,
  restrictToPlans,
  onExecute = noop,
  'data-testid': testId,
}: InlineMenuItemProps): ReturnType<FC> => {
  const itemRef = useRef<HTMLButtonElement>(null);

  const { setIsUpgradeWorkspaceModalOpen } = useCurrentWorkspaceStore();

  const onKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (focused && event.key === 'Enter' && !event.shiftKey) {
        enabled && onExecute();
        event.stopPropagation();
        event.preventDefault();
      }
    },
    [onExecute, focused, enabled]
  );
  useWindowListener('keydown', onKeyDown, true);

  if (focused) {
    itemRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'nearest',
    });
  }

  const { workspacePlan } = useNotebookMetaData();

  const isFeatureAvailableForCurrentPlan =
    !restrictToPlans ||
    (workspacePlan &&
      restrictToPlans &&
      restrictToPlans.includes(workspacePlan));

  const menuItem = (
    <button
      role="menuitem"
      data-testid={testId}
      css={inlineMenuStyles}
      onMouseDown={useCancelingEvent(() => {
        enabled && isFeatureAvailableForCurrentPlan && onExecute();
      })}
      data-focused={focused}
      ref={itemRef}
    >
      <span
        css={[
          iconStyles,
          (!enabled || !isFeatureAvailableForCurrentPlan) &&
            css({ opacity: '0.5' }),
        ]}
      >
        {icon}
      </span>
      <TextWrapperStyles>
        <TextStyles
          isFeatureAvailableForCurrentPlan={isFeatureAvailableForCurrentPlan}
        >
          <div css={inlineStyles}>
            <strong css={titleStyles}>{title}</strong>
            {!enabled && <span css={soonStyles}>SOON</span>}
          </div>
          <span css={descriptionStyles}>{description}</span>
        </TextStyles>
        {!isFeatureAvailableForCurrentPlan && (
          <Button
            type="primaryBrand"
            size="extraExtraSlim"
            onClick={() => setIsUpgradeWorkspaceModalOpen(true)}
            styles={css({ alignSelf: 'baseline' })}
          >
            Upgrade
          </Button>
        )}
      </TextWrapperStyles>
    </button>
  );

  return menuItem;
};
