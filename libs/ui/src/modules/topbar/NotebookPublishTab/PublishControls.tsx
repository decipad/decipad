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
}

export const PublishControls: FC<PublishControlsProps> = ({
  notebookId,
  allowDuplicate,
  onChangeAllowDuplicate,
  allowComment,
  onChangeAllowComment,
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
    </S.PublishingControlsWrapper>
  );
};
