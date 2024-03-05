import { Button, Dropdown, InputField } from '@decipad/ui';
import { css } from '@emotion/react';
import { Search } from 'libs/ui/src/icons';
import {
  sidebarSearchBoxStyles,
  sidebarSearchIconStyles,
} from 'libs/ui/src/modules/sidebar/EditorSidebar/styles';
import React, { ReactNode, useState } from 'react';

type DropdownChoice = {
  label: string;
  description: string;
};

type SearchFormProps = {
  searchTerm: string;
  label: string;
  placeholder: string;
  onSearchChange: (newValue: string) => void;
  onSearchSubmit: (
    event: React.FormEvent<HTMLFormElement>,
    selectedDropdownValue: string
  ) => void;
  icon?: ReactNode;
  disabled?: boolean;
  dropdownChoices?: DropdownChoice[];
};

const SearchForm: React.FC<SearchFormProps> = ({
  searchTerm,
  placeholder,
  onSearchChange,
  onSearchSubmit,
  label,
  icon,
  dropdownChoices,
  disabled = false,
}) => {
  const [selectedDropdownValue, setSelectedDropdownValue] = useState(
    dropdownChoices?.[0].label || ''
  );

  const handleDropdownChange = (newValue: string) => {
    setSelectedDropdownValue(newValue);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSearchSubmit(event, selectedDropdownValue);
  };

  const iconSearchStyles = [sidebarSearchIconStyles, { width: 16, height: 16 }];

  return (
    <form onSubmit={handleSubmit} css={searchFormStyles}>
      <div css={sidebarSearchBoxStyles}>
        <div css={iconSearchStyles}>{icon || <Search />}</div>
        <InputField
          value={searchTerm}
          onChange={(newValue) => onSearchChange(newValue)}
          size="small"
          placeholder={placeholder}
        ></InputField>
        {dropdownChoices && dropdownChoices.length > 0 && (
          <span data-testid="select-ai-model">
            <Dropdown
              onChange={(newSelection) => handleDropdownChange(newSelection)}
              selection={selectedDropdownValue}
              possibleSelections={dropdownChoices}
            />
          </span>
        )}
      </div>
      <Button type="primary" disabled={disabled}>
        {label}
      </Button>
    </form>
  );
};

const searchFormStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: 24,
});

export default SearchForm;
