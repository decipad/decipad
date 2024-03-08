import { Dropdown, InputField } from '@decipad/ui';
import { Search } from 'libs/ui/src/icons';
import React from 'react';
import { DropdownChoice } from '../../atoms/Dropdown/Dropdown';
import { searchFieldWithContainerStyles, searchIconStyles } from './styles';

interface BaseProps {
  searchTerm: string;
  onSearchChange: (newValue: string) => void;
  placeholder: string;
  icon?: React.ReactNode;
}

interface DropdownProps {
  dropdownChoices: DropdownChoice[];
  selectedDropdownValue: string;
  handleDropdownChange: (newValue: string) => void;
}

export type SearchFieldWithDropdownProps = BaseProps &
  Partial<DropdownProps> & {
    dropdownChoices?: DropdownChoice[];
  };

const SearchFieldWithDropdown: React.FC<SearchFieldWithDropdownProps> = ({
  searchTerm,
  onSearchChange,
  placeholder,
  dropdownChoices,
  selectedDropdownValue,
  handleDropdownChange,
  icon,
}) => {
  const renderDropdown = () => {
    if (
      dropdownChoices &&
      handleDropdownChange &&
      selectedDropdownValue !== undefined
    ) {
      return (
        <span data-testid="select-search-field-drop">
          <Dropdown
            onChange={handleDropdownChange}
            selection={selectedDropdownValue}
            possibleSelections={dropdownChoices}
          />
        </span>
      );
    }
    return null;
  };

  return (
    <div css={searchFieldWithContainerStyles}>
      <div css={searchIconStyles}>{icon || <Search />}</div>
      <InputField
        value={searchTerm}
        onChange={(search) => onSearchChange(search)}
        size="small"
        placeholder={placeholder}
      />
      {renderDropdown()}
    </div>
  );
};

export default SearchFieldWithDropdown;
