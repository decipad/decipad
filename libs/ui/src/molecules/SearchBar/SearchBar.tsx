import { isFlagEnabled } from '@decipad/feature-flags';
import { css } from '@emotion/react';
import { FC, useState } from 'react';
import { InputField } from '../../atoms';
import * as icons from '../../icons';

export const SearchBar = (): ReturnType<FC> => {
  const [input, setInput] = useState('');
  const featureFlag = isFlagEnabled('DASHBOARD_SEARCH');
  if (!featureFlag) {
    return <div />;
  }
  return (
    <div css={searchBarStyles}>
      <span css={{ height: '18px', width: '18px' }}>
        <icons.Search />
      </span>
      <span>
        <InputField
          type="search"
          placeholder="Search for notebooks, e.g. Cashflow review status:draft section:personal"
          value={input}
          onChange={setInput}
        ></InputField>
      </span>
    </div>
  );
};

const searchBarStyles = css({
  display: 'inline-flex',
  gap: 8,
  flexDirection: 'row',
  flexWrap: 'nowrap',
  alignItems: 'center',
  alignContent: 'center',
  justifyContent: 'center',
  height: '100%',
});
