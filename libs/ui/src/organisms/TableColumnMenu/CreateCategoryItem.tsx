import { FC, useCallback } from 'react';
import { MenuItem } from '@decipad/ui';
import { useWindowListener } from '@decipad/react-utils';
import { AddToWorkspace } from '../../icons';

interface CreateCategoryItemProps {
  readonly onCreateCategory: () => void;
}

export const CreateCategoryItem: FC<CreateCategoryItemProps> = ({
  onCreateCategory,
}) => {
  const onKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        onCreateCategory();
      }
    },
    [onCreateCategory]
  );

  useWindowListener('keydown', onKeyDown);

  return (
    <MenuItem
      key="dropdown-picker"
      icon={<AddToWorkspace />}
      onSelect={(e) => {
        e.stopPropagation();
        e.preventDefault();
      }}
    >
      Create Category
    </MenuItem>
  );
};
