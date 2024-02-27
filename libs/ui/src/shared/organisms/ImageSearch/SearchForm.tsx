import { Button, InputField } from '@decipad/ui';
import { css } from '@emotion/react';
import { Search } from 'libs/ui/src/icons';
import {
  sidebarSearchBoxStyles,
  sidebarSearchIconStyles,
} from 'libs/ui/src/modules/sidebar/EditorSidebar/styles';
import React from 'react';

type SearchFormProps = {
  searchTerm: string;
  placeholder: string;
  onSearchChange: (newValue: string) => void;
  onSearchSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
};

const SearchForm: React.FC<SearchFormProps> = ({
  searchTerm,
  placeholder,
  onSearchChange,
  onSearchSubmit,
}) => (
  <form onSubmit={onSearchSubmit} css={searchFormStyles}>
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
    </div>
    <Button type="primary">Search</Button>
  </form>
);

const searchFormStyles = css({ display: 'flex', gap: 8 });

export default SearchForm;
