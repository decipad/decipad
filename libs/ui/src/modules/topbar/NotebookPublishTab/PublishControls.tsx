import { isFlagEnabled } from '@decipad/feature-flags';
import { NotebookMetaActionsReturn } from '@decipad/interfaces';
import { css } from '@emotion/react';
import { FC } from 'react';
import { Toggle, Tooltip } from '../../../shared';
import * as S from './styles';

interface PublishControlsProps {
  readonly notebookId: string;
  readonly allowDuplicate: boolean;
  readonly onChangeAllowDuplicate: NotebookMetaActionsReturn['onUpdateAllowDuplicate'];
  readonly publishedStatus: S.NotebookPublishTabProps['publishingState'];
}

export const PublishControls: FC<PublishControlsProps> = ({
  notebookId,
  allowDuplicate,
  publishedStatus,
  onChangeAllowDuplicate,
}) => {
  if (
    publishedStatus !== 'PUBLIC' &&
    !isFlagEnabled('PRIVATE_LINK_ANALYTICS')
  ) {
    return null;
  }

  const isFreeAccount = true;
  const analyticsAreActive = false;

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
                onChange={(newActive) =>
                  onChangeAllowDuplicate(notebookId, newActive)
                }
                locked={isFreeAccount}
              />
            </div>
          }
        >
          Duplication is always allowed for public links
        </Tooltip>
      </S.PublishingControlsItem>
      <S.PublishingControlsItem>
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
                onChange={(newActive) => null}
                locked={isFreeAccount}
              />
            </div>
          }
        >
          Track your users when they interact with this document
        </Tooltip>
      </S.PublishingControlsItem>
    </S.PublishingControlsWrapper>
  );
};
