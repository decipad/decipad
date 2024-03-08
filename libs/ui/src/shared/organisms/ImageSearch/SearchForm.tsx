import { Button } from '@decipad/ui';
import { css } from '@emotion/react';
import React, { ReactNode, useState } from 'react';
import SearchFieldWithDropdown from '../../molecules/SearchFieldWithDropdown/SearchFieldWithDropdown';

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

  return (
    <form onSubmit={handleSubmit} css={searchFormStyles}>
      <SearchFieldWithDropdown
        searchTerm={searchTerm}
        onSearchChange={(newValue) => onSearchChange(newValue)}
        placeholder={placeholder}
        dropdownChoices={dropdownChoices}
        selectedDropdownValue={selectedDropdownValue}
        icon={icon}
        handleDropdownChange={(newSelection) =>
          handleDropdownChange(newSelection)
        }
      />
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
