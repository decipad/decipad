import { isFlagEnabled } from '@decipad/feature-flags';
import { NotebookMetaActionsReturn } from '@decipad/interfaces';
import { useCurrentWorkspaceStore } from '@decipad/react-contexts';
import { css } from '@emotion/react';
import { FC } from 'react';
import { Toggle, Tooltip } from '../../../shared';
import * as S from './styles';

interface PublishControlsProps {
  readonly notebookId: string;
  readonly allowDuplicate: boolean;
  readonly isPremium: boolean;
  readonly onChangeAllowDuplicate: NotebookMetaActionsReturn['onUpdateAllowDuplicate'];
  readonly publishedStatus: S.NotebookPublishTabProps['publishingState'];
  readonly linkType?: 'private' | 'public';
}

export const PublishControls: FC<PublishControlsProps> = ({
  notebookId,
  allowDuplicate,
  publishedStatus,
  isPremium,
  onChangeAllowDuplicate,
  linkType = 'public',
}) => {
  const { setIsUpgradeWorkspaceModalOpen } = useCurrentWorkspaceStore();

  if (
    publishedStatus !== 'PUBLIC' &&
    !isFlagEnabled('PRIVATE_LINK_ANALYTICS')
  ) {
    return null;
  }

  const isFreeAccount = !isPremium;
  const analyticsAreActive = false;
  const autoPublish = true;

  return (
    <S.PublishingControlsWrapper>
      <S.PublishingControlsItem>
        <S.Text>Allow readers to duplicate</S.Text>

        <Tooltip
          hoverOnly
          side="top"
          variant="small"
          wrapperStyles={css({ width: 140 })}
          trigger={
            <div>
              <Toggle
                active={allowDuplicate}
                variant="small-toggle"
                onChange={async (newActive) => {
                  await onChangeAllowDuplicate(notebookId, newActive);
                }}
                locked={isFreeAccount}
              />
            </div>
          }
        >
          {linkType === 'public'
            ? 'Duplication is always allowed for public links'
            : 'Allows users to make their own copy of this document'}
        </Tooltip>
      </S.PublishingControlsItem>
      {isFlagEnabled('DECIPAD_FEATURED') && (
        <S.PublishingControlsItem>
          <S.Text>Feature on decipad gallery</S.Text>

          <Tooltip
            hoverOnly
            side="top"
            variant="small"
            wrapperStyles={css({ width: 140 })}
            trigger={
              <div>
                <Toggle
                  active={true}
                  variant="small-toggle"
                  onChange={(_newActive) => null}
                  locked
                />
              </div>
            }
          >
            Your notebook might be featured in the Decipad gallery with a public
            link
          </Tooltip>
        </S.PublishingControlsItem>
      )}
      {isFlagEnabled('ANONYMOUS_COMMENTING') && (
        <S.PublishingControlsItem>
          <S.Text>Allow readers to comment</S.Text>

          <Tooltip
            hoverOnly
            side="top"
            variant="small"
            wrapperStyles={css({ width: 140 })}
            trigger={
              <div>
                <Toggle
                  active={false}
                  variant="small-toggle"
                  onChange={(_newActive) => null}
                />
              </div>
            }
          >
            Restrict un-authenticated users from commenting in this notebook
          </Tooltip>
        </S.PublishingControlsItem>
      )}
      <S.PublishingControlsItem
        // eslint-disable-next-line decipad/css-prop-named-variable
        css={css({ userSelect: 'none', cursor: 'pointer' })}
        onClick={() => {
          if (isFreeAccount) {
            setIsUpgradeWorkspaceModalOpen(true);
          }
        }}
      >
        <S.Text>
          Enable analytics tracking {isFreeAccount && <S.Badge>Plus</S.Badge>}
        </S.Text>

        <Tooltip
          hoverOnly
          side="top"
          variant="small"
          wrapperStyles={css({ width: 140 })}
          trigger={
            <div>
              <Toggle
                active={analyticsAreActive}
                variant="small-toggle"
                onChange={(_newActive) => null}
                locked={isFreeAccount}
              />
            </div>
          }
        >
          Track user interactions on this document
        </Tooltip>
      </S.PublishingControlsItem>
      {isFlagEnabled('AUTO_PUBLISHING') && (
        <S.PublishingControlsItem
          // eslint-disable-next-line decipad/css-prop-named-variable
          css={css({ userSelect: 'none', cursor: 'pointer' })}
        >
          <S.Text>Auto-publishing</S.Text>

          <Tooltip
            hoverOnly
            side="top"
            variant="small"
            wrapperStyles={css({ width: 140 })}
            trigger={
              <div>
                <Toggle
                  active={autoPublish}
                  variant="small-toggle"
                  onChange={(_newActive) => null}
                />
              </div>
            }
          >
            {autoPublish
              ? 'Viewers will see live version'
              : 'Viewers will see latest manual publish'}
          </Tooltip>
        </S.PublishingControlsItem>
      )}
    </S.PublishingControlsWrapper>
  );
};
