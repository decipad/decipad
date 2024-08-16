import { isFlagEnabled } from '@decipad/feature-flags';
import { NotebookMetaActionsReturn } from '@decipad/interfaces';
import { FC } from 'react';
import { Toggle } from '../../../shared';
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
          locked={true}
        />
      </S.PublishingControlsItem>
    </S.PublishingControlsWrapper>
  );
};
