import styled from '@emotion/styled';
import { useCallback } from 'react';

import { cssVar } from '@decipad/ui';
import { TimePeriod } from './TimePeriod';
// import { useHasBlock } from '@decipad/editor-hooks';
import { notebooks } from '@decipad/routing';
import {
  DEFAULT_INTERVAL,
  DEFAULT_LAST_PERIOD,
  Interval,
  LastPeriod,
  intervals,
  lastPeriods,
} from '@decipad/notebook-tabs';
import { useRouteParams } from 'typesafe-routes/react-router';
import { isValid } from 'date-fns';
import { useNavigate } from 'react-router-dom';
// import { Button } from 'libs/ui/src/ui/button';
import { useNotebookMetaData } from '@decipad/react-contexts';
// import SidebarAnimated from 'libs/ui/src/icons/SidebarAnimated';

export const GlobalFilters = () => {
  const query = useRouteParams(notebooks({}).notebook);
  const navigate = useNavigate();
  const { setSidebar, isSidebarClosed } = useNotebookMetaData();

  const handleOnChange = useCallback(
    ({
      startDate,
      interval,
      lastPeriod,
    }: {
      startDate: Date | null;
      interval: Interval;
      lastPeriod: LastPeriod;
    }) => {
      if (!startDate) return;

      const formattedDate = startDate.toISOString().split('T')[0];

      if (
        query.FilterStartDate !== formattedDate ||
        query.FilterInterval !== interval ||
        query.FilterLastPeriod !== lastPeriod
      ) {
        const searchParams = new URLSearchParams();
        searchParams.set('FilterStartDate', formattedDate);
        searchParams.set('FilterInterval', interval);
        searchParams.set('FilterLastPeriod', lastPeriod);

        navigate(`${window.location.pathname}?${searchParams.toString()}`);
      }
    },
    [navigate, query]
  );

  // const hasBlock = useHasBlock('integration-block');
  const hasBlock = true;

  // Hide filters if there is no integration block
  if (!hasBlock) return null;

  // Validate start date. If not found or invalid, use today's date.
  const startDate = (
    query.FilterStartDate && isValid(new Date(query.FilterStartDate))
      ? new Date(query.FilterStartDate)
      : new Date()
  )
    .toISOString()
    .split('T')[0];

  // Validate interval and last period. If not found, use default.
  const intervalEnum = intervals.find(
    (i) => i.toLowerCase() === query.FilterInterval?.toLowerCase()
  );
  const lastPeriodEnum = lastPeriods.find(
    (i) => i.toLowerCase() === query.FilterLastPeriod?.toLowerCase()
  );

  const interval = intervalEnum ?? DEFAULT_INTERVAL;
  const lastPeriod = lastPeriodEnum ?? DEFAULT_LAST_PERIOD;

  const currentPath = window.location.pathname;
  const isDataMode = currentPath.includes('data-tab');

  const handleToggleSidebar = () => {
    if (isSidebarClosed()) {
      setSidebar({ type: 'default-sidebar' });
    } else {
      setSidebar({ type: 'closed' });
    }
  };

  return (
    <FiltersContainer data-mode={isDataMode ? 'data-mode' : 'notebook'}>
      <div className="flex-1">
        <TimePeriod
          startDate={startDate}
          interval={interval}
          lastPeriod={lastPeriod}
          onChange={handleOnChange}
        />
      </div>

      {/* {!isDataMode && (
        <Button
          size="iconSm"
          variant={isSidebarClosed() ? 'secondary' : 'outline'}
          onClick={handleToggleSidebar}
        >
          <SidebarAnimated isOpen={!isSidebarClosed()} />
        </Button>
      )} */}
    </FiltersContainer>
  );
};

const FiltersContainer = styled.div({
  display: 'flex',
  width: '100%',
  gap: '12px',
  padding: '8px 12px',
  marginBottom: '-12px',

  '&[data-mode="data-mode"]': {
    borderBottom: `1px solid ${cssVar('borderDefault')}`,
    marginBottom: '0px',
  },
});
