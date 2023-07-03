import { FC, useCallback, useState } from 'react';
import { DropdownOption, MenuItem } from '@decipad/ui';
import { useWindowListener } from '@decipad/react-utils';
import { AddToWorkspace } from '../../icons';

interface CreateCategoryItemProps {
  readonly onCreateCategory: (categoryName: string) => void;
}

export const CreateCategoryItem: FC<CreateCategoryItemProps> = ({
  onCreateCategory,
}) => {
  const [isCreating, setIsCreating] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');

  const onKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        setIsCreating(false);
        onCreateCategory(newCategoryName);
      }
    },
    [newCategoryName, onCreateCategory]
  );

  useWindowListener('keydown', onKeyDown);

  if (isCreating) {
    return (
      <DropdownOption value={newCategoryName} setValue={setNewCategoryName} />
    );
  }

  return (
    <MenuItem
      key="dropdown-picker"
      icon={<AddToWorkspace />}
      onSelect={(e) => {
        e.stopPropagation();
        e.preventDefault();
        setIsCreating(true);
      }}
    >
      Create Category
    </MenuItem>
  );
};
