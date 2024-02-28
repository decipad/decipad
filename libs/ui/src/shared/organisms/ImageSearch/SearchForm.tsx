import { Button, Dropdown, InputField } from '@decipad/ui';
import { css } from '@emotion/react';
import { Search } from 'libs/ui/src/icons';
import {
  sidebarSearchBoxStyles,
  sidebarSearchIconStyles,
} from 'libs/ui/src/modules/sidebar/EditorSidebar/styles';
import React, { useState } from 'react';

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
  dropdownChoices?: DropdownChoice[];
};

const SearchForm: React.FC<SearchFormProps> = ({
  searchTerm,
  placeholder,
  onSearchChange,
  onSearchSubmit,
  label,
  dropdownChoices,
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

  return (
    <form onSubmit={handleSubmit} css={searchFormStyles}>
      <div css={sidebarSearchBoxStyles}>
        <div css={sidebarSearchIconStyles}>
          <Search />
        </div>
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
      <Button type="primary">{label}</Button>
    </form>
  );
};

const searchFormStyles = css({ display: 'flex', gap: 8 });

export default SearchForm;
