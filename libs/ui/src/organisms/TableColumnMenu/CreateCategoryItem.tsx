import { FC } from 'react';
import { MenuItem } from '@decipad/ui';
import { AddToWorkspace } from '../../icons';

interface CreateCategoryItemProps {
  readonly onCreateCategory: () => void;
}

export const CreateCategoryItem: FC<CreateCategoryItemProps> = ({
  onCreateCategory,
}) => (
  <MenuItem
    key="dropdown-picker"
    icon={<AddToWorkspace />}
    onSelect={(e) => {
      e.stopPropagation();
      e.preventDefault();
      onCreateCategory();
    }}
  >
    Create Category
  </MenuItem>
);
