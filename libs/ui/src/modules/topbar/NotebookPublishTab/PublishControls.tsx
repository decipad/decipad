import { FC } from 'react';
import * as S from './styles';
import { Toggle } from '../../../shared';
import { NotebookMetaActionsReturn } from '@decipad/interfaces';

interface PublishControlsProps {
  readonly notebookId: string;
  readonly allowDuplicate: boolean;
  readonly onChangeAllowDuplicate: NotebookMetaActionsReturn['onUpdateAllowDuplicate'];
  readonly allowComment?: boolean;
  readonly onChangeAllowComment?: NotebookMetaActionsReturn['onUpdateAllowComment'];
  readonly enableAnalytics?: boolean;
  readonly onChangeEnableAnalytics?: NotebookMetaActionsReturn['onUpdateEnableAnalytics'];
}

export const PublishControls: FC<PublishControlsProps> = ({
  notebookId,
  allowDuplicate,
  onChangeAllowDuplicate,
  allowComment,
  onChangeAllowComment,
  enableAnalytics,
  onChangeEnableAnalytics,
}) => {
  return (
    <S.PublishingControlsWrapper>
      <S.PublishingControlsItem>
        <S.Text>Allow readers to duplicate</S.Text>
        <Toggle
          active={allowDuplicate}
          variant="small-toggle"
          onChange={(newActive) =>
            onChangeAllowDuplicate(notebookId, newActive)
          }
        />
      </S.PublishingControlsItem>
      {allowComment !== undefined &&
        typeof onChangeAllowComment === 'function' && (
          <S.PublishingControlsItem>
            <S.Text>Allow readers to comment</S.Text>
            <Toggle
              active={allowComment}
              variant="small-toggle"
              onChange={(newActive) =>
                onChangeAllowComment(notebookId, newActive)
              }
            />
          </S.PublishingControlsItem>
        )}
      {enableAnalytics !== undefined &&
        typeof onChangeEnableAnalytics === 'function' && (
          <S.PublishingControlsItem>
            <S.Text>Enable analytics</S.Text>
            <Toggle
              active={enableAnalytics}
              variant="small-toggle"
              onChange={(newActive) =>
                onChangeEnableAnalytics(notebookId, newActive)
              }
            />
          </S.PublishingControlsItem>
        )}
    </S.PublishingControlsWrapper>
  );
};
