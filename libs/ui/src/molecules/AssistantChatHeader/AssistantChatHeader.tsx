/* eslint decipad/css-prop-named-variable: 0 */
import { css } from '@emotion/react';
import { componentCssVars, cssVar, p12Bold, p13Medium } from '../../primitives';
import { Magic, Trash } from '../../icons';
import { Tooltip } from '../../atoms';
import { isFlagEnabled } from '@decipad/feature-flags';
import { useCallback } from 'react';

// Copied from backendtypes constant
const MAX_CREDITS_EXEC_COUNT = {
  free: 50,
  pro: 500,
};

const getLimit = (isPremium: boolean) =>
  isPremium ? MAX_CREDITS_EXEC_COUNT.pro : MAX_CREDITS_EXEC_COUNT.free;

const TOKENS_TO_CREDITS = 2_000;

export const wrapperStyles = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
});

const headingStyles = css(p13Medium, {
  height: 32,
  display: 'flex',
  alignItems: 'center',
  padding: '4px 8px 4px 10px',
  gap: 4,
  backgroundColor: cssVar('backgroundDefault'),
  borderRadius: 8,
  color: cssVar('textHeavy'),
});

const iconStyles = css({
  width: 16,
  height: 16,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',

  svg: {
    width: 14,
    height: 14,

    path: {
      fill: cssVar('textHeavy'),
      stroke: cssVar('textHeavy'),
    },
  },
});

export const titleStyles = css(p13Medium, {
  color: cssVar('textHeavy'),
  margin: 0,
  paddingTop: 2,
  marginRight: 4,
});

const tagStyles = css(p13Medium, {
  color: cssVar('textSubdued'),
  height: 32,
  padding: '0px 8px',
  margin: '-4px -8px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: 6,
  marginLeft: 4,
  backgroundColor: cssVar('backgroundDefault'),
  boxShadow: `0 0 0 2px ${cssVar('backgroundMain')}`,
  cursor: 'default',
  transition: 'background-position 0.3s ease-in-out',
});

export const buttonStyles = css(p13Medium, {
  height: 32,
  width: 32,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: 6,
  color: cssVar('textSubdued'),
  backgroundColor: cssVar('backgroundDefault'),
  cursor: 'pointer',

  '& > svg': {
    width: 18,
    height: 18,
  },

  '&:hover': {
    backgroundColor: cssVar('backgroundHeavy'),
    color: cssVar('textDefault'),
  },

  '&:active': {
    backgroundColor: cssVar('backgroundHeavier'),
    color: cssVar('textHeavy'),
  },
});

const labelStyles = css(p12Bold, {
  color: cssVar('textHeavy'),
  backgroundColor: cssVar('backgroundHeavier'),
  padding: '1px 4px 0px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  height: 20,
  minWidth: 20,
  marginLeft: 4,
  borderRadius: '4px',
});

const tooltipTitleStyles = css(p12Bold, {
  color: componentCssVars('TooltipText'),
});

/*
const tooltipTextStyles = css({
  color: componentCssVars('TooltipTextSecondary'),
});
*/

const Credits: React.FC<{ isPremium: boolean; creditsUsed: number }> = ({
  isPremium,
  creditsUsed,
}) => (
  <Tooltip
    trigger={
      <span css={labelStyles}>
        <span>Credits</span>
        <span css={creditsStyles}>
          {Math.floor(getLimit(isPremium) - creditsUsed / TOKENS_TO_CREDITS)}
        </span>
      </span>
    }
    side="bottom"
    variant="small"
  >
    <div css={tooltipTitleStyles}>
      {Math.floor(getLimit(isPremium) - creditsUsed / TOKENS_TO_CREDITS)}/
      {getLimit(isPremium)} used
    </div>
  </Tooltip>
);

type AssistantChatHeaderProps = {
  onClear: () => void;
  creditsUsed?: number;
  creditsQuotaLimit?: number;
  isPremium?: boolean;
  onStop: () => void;
  isGenerating: boolean;
};

export const AssistantChatHeader: React.FC<AssistantChatHeaderProps> = ({
  onClear,
  creditsUsed = 0,
  isPremium = false,
  onStop,
  isGenerating,
}) => {
  const handleStop = useCallback(() => {
    onClear();
    if (isGenerating) {
      onStop();
    }
  }, [isGenerating, onClear, onStop]);

  return (
    <div css={wrapperStyles}>
      <div css={headingStyles}>
        <div css={iconStyles}>
          <Magic />
        </div>
        <p css={titleStyles}>Talk and build with AI</p>
        <Tooltip
          trigger={
            <span css={tagStyles}>
              <span css={{ paddingTop: 1 }}>Experimental</span>
            </span>
          }
          side="bottom"
          variant="small"
        >
          <p css={tooltipTextStyles}>
            Please, keep in mind that this experimental version can make
            mistakes. Please provide feedback to help us improve.
          </p>
        </Tooltip>
      </div>
      <div css={{ display: 'flex', gap: 8 }}>
        {isFlagEnabled('RESOURCE_USAGE_COUNT') && (
          <Tooltip
            trigger={
              <span css={headingStyles}>
                <span css={{ paddingTop: 1 }}>Credits</span>
                <span css={labelStyles}>{creditsUsed}</span>
              </span>
            }
            side="bottom"
            variant="small"
          >
            <p css={tooltipTitleStyles}>
              {creditsUsed}/{creditsQuotaLimit} used
            </p>
            {!isPremium && (
              <p css={tooltipTextStyles}>Upgrade to Pro plan to get more</p>
            )}
          </Tooltip>
        )}

        <Tooltip
          trigger={
            <button css={buttonStyles} onClick={handleStop}>
              <Trash />
            </button>
          }
          side="bottom"
          variant="small"
        >
          <span>Clear all chat history</span>
        </Tooltip>
      </div>
    </div>
  );
};
