import { isFlagEnabled } from '@decipad/feature-flags';
import { css } from '@emotion/react';
import { FC, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import {
  ArrayParam,
  StringParam,
  useQueryParam,
  withDefault,
} from 'use-query-params';
import { InputField } from '../../atoms';
import { AvailableColorStatus } from '../../atoms/ColorStatus/ColorStatus';
import * as icons from '../../icons';

export const SearchBar = (): ReturnType<FC> => {
  const [search, setSearch] = useQueryParam(
    'search',
    withDefault(StringParam, '')
  );
  const [status, setStatus] = useQueryParam(
    'status',
    withDefault(ArrayParam, [])
  );
  const [visibility, setVisibility] = useQueryParam(
    'visibility',
    withDefault(StringParam, '')
  );

  function handleChange(event: React.ChangeEvent<HTMLFormElement>) {
    const form = event.currentTarget;
    const formData = new FormData(form);

    setStatus(formData.getAll('status') as string[]);
    setVisibility(formData.get('visibility') as string);
  }

  const { '*': maybeWorkspaceFolder } = useParams();
  const displaySearchBox =
    isFlagEnabled('DASHBOARD_SEARCH') && maybeWorkspaceFolder === '';
  const noNulls = useMemo(
    () => status.filter((x) => x !== null) as string[],
    [status]
  );

  if (!displaySearchBox) {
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
          value={search}
          onChange={setSearch}
        />
      </span>
      <form onChange={handleChange}>
        <label>
          <input
            defaultChecked={visibility === 'public'}
            type="radio"
            name="visibility"
            value="public"
          />
          Public
        </label>
        <label>
          <input
            defaultChecked={visibility === 'private'}
            type="radio"
            name="visibility"
            value="private"
          />
          Private
        </label>
        {AvailableColorStatus.map((label, i) => (
          <label>
            <input
              key={`searchBox-Status-${i}`}
              defaultChecked={noNulls.includes(label)}
              type="checkbox"
              name="status"
              value={label}
            />
            {label}
          </label>
        ))}
      </form>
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
