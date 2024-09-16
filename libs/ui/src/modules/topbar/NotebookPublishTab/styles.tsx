/* eslint-disable camelcase */
/* eslint decipad/css-prop-named-variable: 0 */
import { Publish_State } from '@decipad/graphql-client';
import {
  NotebookMetaActionsReturn,
  PublishedVersionState,
} from '@decipad/interfaces';
import { css } from '@emotion/react';
import styled from '@emotion/styled';
import { format } from 'date-fns';
import { Info } from 'libs/ui/src/icons';
import { Tooltip } from 'libs/ui/src/shared';
import { FC } from 'react';
import {
  componentCssVars,
  cssVar,
  p10Bold,
  p12Regular,
  p13Medium,
  p13Regular,
  p14Medium,
  p14Regular,
  p8Medium,
} from '../../../primitives';

export const innerPopUpStyles = css({
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  gap: '16px',
});

export const groupStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
});

export const aliasInputStyles = css(p14Medium, {
  color: cssVar('textHeavy'),
  padding: '6px 12px',
  borderRadius: '6px',
  border: `1px solid ${cssVar('borderSubdued')}`,
});

export const horizontalGroupStyles = css(groupStyles, { flexDirection: 'row' });

export const titleAndToggleStyles = css(horizontalGroupStyles, {
  justifyContent: 'space-between',

  alignItems: 'center',

  button: {
    height: 18,
    width: 34,
  },
  'button span': {
    height: 14,
    width: 14,
  },
});

export const titleStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: 4,
});

/**
 * The styles for the parent div that wraps the copy button and the text box.
 */
export const clipboardWrapperStyles = css({
  height: '32px',
  border: '1px solid',
  borderColor: cssVar('backgroundHeavy'),
  borderRadius: '6px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  whiteSpace: 'nowrap',
});

export const copyButtonStyles = css(p13Regular, {
  height: '100%',
  backgroundColor: cssVar('backgroundHeavy'),
  borderRadius: '4px',
  display: 'flex',
  alignItems: 'center',
  padding: '0px 8px 0px 4px',
  button: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    svg: {
      width: '16px',
      height: '16px',
    },
  },
});

export const copyInnerButtonStyles = css(p13Regular, {
  fontWeight: 700,
  color: cssVar('textHeavy'),
  padding: '0px 2px',
});

/**
 * The link text box on the right side of the copy button styles.
 */
export const padLinkTextStyles = css(p13Regular, {
  userSelect: 'all',

  width: '100%',
  overflow: 'hidden',
  padding: '0px 6px',
});

export const triggerStyles = css(p13Medium, {
  display: 'flex',
  justifyContent: 'space-between',
  borderRadius: '6px',
  height: '32px',
  border: `1px solid ${cssVar('borderSubdued')}`,
  padding: '8px',
  svg: { width: '16px', height: '16px' },
  alignItems: 'center',
});

export const triggerTitleIconStyles = css({
  display: 'flex',
  gap: '4px',
  alignItems: 'center',
});

export const publishModeWrapper = css({
  backgroundColor: cssVar('backgroundMain'),
  border: `1px solid ${cssVar('borderSubdued')}`,
  marginTop: '4px',
  width: 'calc(320px - 32px)',
  borderRadius: '8px',
  display: 'flex',
  overflow: 'hidden',
  flexDirection: 'column',
  padding: '6px',
  gap: '2px',
  zIndex: 10000,
  svg: {
    width: '24px',
    height: '24px',
  },
});

export const publishMode = css({
  display: 'flex',
  gap: '12px',
  padding: '8px 12px 8px 8px',
  cursor: 'pointer',
  borderRadius: '6px',

  ':hover:not([aria-disabled="true"])': {
    background: cssVar('backgroundDefault'),
  },

  '&[aria-selected="true"]:not([aria-disabled="true"])': {
    background: cssVar('backgroundDefault'),
  },

  '& > div': {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    flex: 1,
  },
  p: {
    ...p13Medium,
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    svg: {
      width: '16px',
      height: '16px',
    },
  },
  span: {
    ...p12Regular,
    lineHeight: '16px',
    fontWeight: 400,
    color: cssVar('textSubdued'),
  },
  svg: {
    width: '16px',
    height: '16px',
  },
});

export const requiresUpgradeStyles = css(p8Medium, {
  display: 'flex',
  padding: '4px',
  justifyContent: 'center',
  alignItems: 'center',
  borderRadius: '4px',
  background: componentCssVars('RequiresPremium'),
  color: componentCssVars('RequiresPremiumText'),
  textTransform: 'uppercase',
});

export const publishNewChangesStyles = css({
  display: 'flex',
  alignItems: 'baseline',
  gap: '14px',
  height: 60,
  backgroundColor: cssVar('backgroundAccent'),
  borderRadius: 6,
  padding: 14,
  '&::after': {
    content: '""',
    position: 'absolute',
    left: '50%',
    transform: 'translateX(475%) translateY(285%)',
    borderWidth: '8px',
    borderStyle: 'solid',
    borderColor: `${cssVar(
      'backgroundAccent'
    )} transparent transparent transparent`,
  },
});

const publishWritingP = css(p14Medium, { color: cssVar('textHeavy') });
const publishWritingP2 = css(p14Regular, { color: cssVar('textSubdued') });
const publishWritingP3 = css(p12Regular, { color: cssVar('textSubdued') });

export const TabContents = styled.div({
  display: 'flex',
  flexDirection: 'column',
  gap: '16px',
  padding: '16px 0px 0px',
});

export const TabDescription = styled.p({
  ...publishWritingP2,
  margin: 0,
});

export const Label = styled.p({
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  margin: 0,
  ...publishWritingP3,
});

export const StrongText = styled.strong({
  color: cssVar('textHeavy'),
});

export const BasicGap = styled.div({
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
});

export const iconButtonStyles = css({
  flexGrow: 'initial',
  padding: 8,
  color: cssVar('textDefault'),
});

/**
 * The reason I need this, is because the `Toggle` in publish controls.
 * Needs to have `position: relative`, to make the sliding circle on the inside work.
 *
 * However, this interferes with the sibliing `Popover`, which only has `z-index: auto`,
 * So we must force Radix to be a little more interesting
 *
 * We use `!important` because Radix sets the styles as inline styles on the HTML element,
 * Without `!important` we get overriden
 *
 */
export const HackyButNeededZIndexStyles = css({
  '> [data-radix-popper-content-wrapper]': {
    zIndex: '10 !important',
  },
});

// ==============================================
// Types
// ==============================================

export interface NotebookPublishTabProps {
  readonly notebookId: string;
  readonly notebookName: string;
  readonly isAdmin: boolean;
  readonly publishingState: Publish_State;
  readonly isPremium: boolean;
  readonly publishedVersionState: PublishedVersionState;
  readonly buildLink: (shortName?: string) => string;
  readonly allowDuplicate: boolean;
  readonly currentSnapshot:
    | {
        createdAt?: string;
        updatedAt?: string;
        snapshotName?: string;
      }
    | undefined;
  readonly onUpdatePublish: NotebookMetaActionsReturn['onUpdatePublishState'];
  readonly onPublish: NotebookMetaActionsReturn['onPublishNotebook'];
  readonly onUpdateAllowDuplicate: NotebookMetaActionsReturn['onUpdateAllowDuplicate'];
  readonly onAddAlias: NotebookMetaActionsReturn['onAddAlias'];
  readonly onUpsertAlias: NotebookMetaActionsReturn['onUpsertAlias'];
  readonly onRemoveAlias: NotebookMetaActionsReturn['onRemoveAlias'];
}

// ==============================================
// React Util components
// ==============================================

export const RequiresUpgrade: FC = () => (
  <div css={requiresUpgradeStyles}>Upgrade Now</div>
);

export const PublishingWriting: FC = () => (
  <div css={innerPopUpStyles}>
    <div css={groupStyles}>
      <div css={titleAndToggleStyles}>
        <div css={titleStyles}>
          <p css={publishWritingP}>Share Externally</p>
          <p css={publishWritingP2}>
            Generate a shareable link and adjust settings
          </p>
        </div>
      </div>
    </div>
  </div>
);

export const PublishedDate: FC<{
  currentSnapshot: NotebookPublishTabProps['currentSnapshot'];
  publishedVersionState: NotebookPublishTabProps['publishedVersionState'];
}> = ({ publishedVersionState, currentSnapshot }) => {
  if (
    currentSnapshot == null ||
    currentSnapshot.createdAt == null ||
    currentSnapshot.updatedAt == null ||
    publishedVersionState == null
  ) {
    return null;
  }

  const date = format(
    new Date(currentSnapshot.updatedAt ?? currentSnapshot.createdAt ?? ''),
    'LLL do, HH:mm'
  );

  return (
    <p css={p13Regular} data-testid="version-date">
      Notebook has unpublished changes. Last on {date}. Click to update
    </p>
  );
};

export const Text = styled.div({
  ...p14Regular,
  display: 'flex',
  gap: 4,
  alignItems: 'center',
  color: cssVar('textHeavy'),
});
export const PublishingControlsWrapper = styled.div({
  display: 'flex',
  flexDirection: 'column',
  gap: 12,
});

export const PublishingControlsItem = styled.div({
  display: 'flex',
  justifyContent: 'space-between',
  height: '18px',
  alignItems: 'center',
  paddingTop: '6px',
  paddingBottom: '6px',
});

export const Badge = styled.div(p10Bold, {
  userSelect: 'none',
  display: 'inline-block',
  padding: '2px 4px',
  borderRadius: 4,
  marginLeft: 4,
  lineHeight: 1,
  textTransform: 'uppercase',
  backgroundColor: componentCssVars('ButtonPrimaryDefaultBackground'),
  color: componentCssVars('ButtonPrimaryDefaultText'),
});

export const ButtonFlexContainer = styled.div({
  display: 'flex',
  flexDirection: 'row-reverse',
  flexWrap: 'wrap',
  gap: 8,
  svg: {
    height: 16,
    width: 16,
  },
});

export const LabelAndInputContainer = styled.div({
  display: 'flex',
  flexDirection: 'column',
  gap: 4,
  input: { width: '100%' },
});

export const InfoButton = ({ message }: { message: string }) => (
  <div
    css={{
      display: 'inline-block',
      cursor: 'help',
      width: 16,
    }}
  >
    <Tooltip
      hoverOnly
      side="top"
      variant="small"
      wrapperStyles={css({ width: 140 })}
      trigger={
        <div css={css({ svg: { color: cssVar('textDisabled') } })}>
          <Info />
        </div>
      }
    >
      {message}
    </Tooltip>
  </div>
);
