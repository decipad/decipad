import { FC } from 'react';
import { Toggle } from '../../atoms/Toggle/Toggle';

interface SnapshotBlockProps {
  readonly snapshotName: string;
  readonly snapshotId: string;
  readonly onClickSnapshotButton: (isSelected: boolean) => void;
  readonly isSelected?: boolean;
}

export const SnapshotBlock: FC<SnapshotBlockProps> = ({
  snapshotName,
  snapshotId,
  onClickSnapshotButton,
  isSelected = false,
}) => {
  return (
    <li key={snapshotId}>
      <span>{snapshotName}</span>
      <div>
        <Toggle
          active={isSelected}
          onChange={onClickSnapshotButton}
          ariaRoleDescription="select snapshot"
        />
      </div>
    </li>
  );
};
