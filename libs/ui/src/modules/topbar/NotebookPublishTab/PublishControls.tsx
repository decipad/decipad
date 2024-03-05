import { FC } from 'react';
import * as S from './styles';
import { Toggle } from '../../../shared';

interface PublishControlsProps {
  readonly publishedStatus: S.NotebookPublishTabProps['publishingState'];
  readonly allowDuplicate: boolean;
  readonly onChangeAllowDuplicate: (allowDuplicate: boolean) => void;
}

export const PublishControls: FC<PublishControlsProps> = ({
  publishedStatus,
  allowDuplicate,
  onChangeAllowDuplicate,
}) => {
  if (publishedStatus !== 'PUBLIC') {
    return null;
  }

  return (
    <S.PublishingControlsWrapper>
      <S.PublishingControlsItem>
        <span>Allow duplicate</span>
        <Toggle active={allowDuplicate} onChange={onChangeAllowDuplicate} />
      </S.PublishingControlsItem>
    </S.PublishingControlsWrapper>
  );
};
