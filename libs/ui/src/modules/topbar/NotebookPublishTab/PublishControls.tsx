import { isFlagEnabled } from '@decipad/feature-flags';
import { NotebookMetaActionsReturn } from '@decipad/interfaces';
import { useCurrentWorkspaceStore } from '@decipad/react-contexts';
import { css } from '@emotion/react';
import { FC } from 'react';
import { Toggle } from '../../../shared';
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

  if (isFreeAccount && linkType === 'private') {
    return null;
  }

  const [anonymousMsg, duplicateMsg, trackMsg, publishMsg] = [
    'Restrict anonymous users from commenting in this notebook',
    linkType === 'public'
      ? 'Duplication is always allowed for public links'
      : 'Allows users to make their own copy of this document',
    'Track user interactions on this document',
    autoPublish
      ? 'Viewers will see the latest edit to the document'
      : 'Viewers will see latest version you share',
  ];

  return (
    <S.PublishingControlsWrapper>
      {isFlagEnabled('ANONYMOUS_COMMENTING') && (
        <S.PublishingControlsItem>
          <S.Text>
            <span>Allow readers to comment</span>
            <S.InfoButton message={anonymousMsg} />
          </S.Text>
          <Toggle
            active={false}
            variant="small-toggle"
            onChange={(_newActive) => null}
          />
        </S.PublishingControlsItem>
      )}
      <S.PublishingControlsItem>
        <S.Text disabled={isFreeAccount}>
          <span>Allow readers to duplicate</span>
          <S.InfoButton message={duplicateMsg} />
        </S.Text>
        <Toggle
          active={allowDuplicate}
          variant="small-toggle"
          onChange={async (newActive) => {
            await onChangeAllowDuplicate(notebookId, newActive);
          }}
          locked={isFreeAccount}
        />
      </S.PublishingControlsItem>

      <S.PublishingControlsItem
        // eslint-disable-next-line decipad/css-prop-named-variable
        css={css({ userSelect: 'none', cursor: 'pointer' })}
        onClick={() => {
          if (isFreeAccount) {
            setIsUpgradeWorkspaceModalOpen(true);
          }
        }}
      >
        <S.Text disabled={isFreeAccount}>
          <span>Enable analytics tracking</span>
          {isFreeAccount && <S.Badge>Plus</S.Badge>}
          {!isFreeAccount && <S.InfoButton message={trackMsg} />}
        </S.Text>
        <Toggle
          active={analyticsAreActive}
          variant="small-toggle"
          onChange={(_newActive) => null}
          locked={isFreeAccount}
        />
      </S.PublishingControlsItem>
      {isFlagEnabled('AUTO_PUBLISHING') && linkType === 'public' && (
        <S.PublishingControlsItem
          // eslint-disable-next-line decipad/css-prop-named-variable
          css={css({ userSelect: 'none', cursor: 'pointer' })}
        >
          <S.Text>
            <span>Live-sharing</span>
            <S.InfoButton message={publishMsg} />
          </S.Text>
          <Toggle
            active={autoPublish}
            variant="small-toggle"
            onChange={(_newActive) => null}
          />
        </S.PublishingControlsItem>
      )}
    </S.PublishingControlsWrapper>
  );
};
