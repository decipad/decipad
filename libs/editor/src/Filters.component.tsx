import { useNotebookWithIdState } from '@decipad/notebook-state';
import { css } from '@emotion/react';
import { z } from 'zod';
import DatePicker from 'react-datepicker';
import {
  cssVar,
  DatePickerWrapper,
  DropdownFieldTrigger,
  DropdownMenu,
  p12Medium,
  SelectItems,
} from '@decipad/ui';
import { Add, Calendar, Close, Filter } from 'libs/ui/src/icons';
import { EditableFilter, useComputer, useFilters } from '@decipad/editor-hooks';
import { isFlagEnabled } from '@decipad/feature-flags';
import { useNotebookMetaData } from '@decipad/react-contexts';
import { useNotebookRoute } from '@decipad/routing';
import { useGetNotebookMetaQuery } from '@decipad/graphql-client';
import { isDeciNumberInput } from '@decipad/number';
import { format } from 'date-fns';
import { Result } from 'libs/language-interfaces/src/Result';
import { useCallback, useEffect, useState, useMemo, useRef } from 'react';
import { omit, isEqual } from 'lodash';
import { FilterType, IntegrationTypes } from '@decipad/editor-types';
import { assert } from '@decipad/utils';
import { SerializedFilter } from 'libs/editor-types/src/integrations';
import { deciOverflowXStyles } from 'libs/ui/src/styles/scrollbars';
import { useWindowListener } from '@decipad/react-utils';
import { Time } from '@decipad/language-interfaces';
import { Add, Close } from 'libs/ui/src/icons';

const filtersContainer = css(deciOverflowXStyles, {
  maxWidth: '620px',
  margin: '0 auto',
  marginTop: '26px',
  marginBottom: '24px',
  paddingBottom: '2px',
  display: 'flex',
});

const filterWrapper = css(p12Medium, {
  display: 'inline-flex',
  gap: '1px',
  marginRight: '10px',
  color: cssVar('textDefault'),
});

const datePickerWrapper = css({
  minWidth: '120px',
});

const borderRadius = 5;

const filterChild = css({
  background: cssVar('backgroundDefault'),
  padding: '4px 8px',
  display: 'flex',
  alignItems: 'center',
});
const filterName = css(filterChild, {
  borderBottomLeftRadius: borderRadius,
  borderTopLeftRadius: borderRadius,
  color: cssVar('textDisabled'),
});
const filterComparison = css(filterChild, {
  color: cssVar('textDisabled'),
  paddingTop: '2px',
  paddingBottom: '0px',
});
const filterValue = css(filterChild, {
  minWidth: '110px',
  display: 'block',
});

const filterDelete = css(filterChild, {
  borderTopRightRadius: borderRadius,
  borderBottomRightRadius: borderRadius,
  padding: '4px',
  width: '24px',
  cursor: 'pointer',
  '&:hover': {
    background: cssVar('backgroundHeavy'),
  },
  '&:focus': {
    outline: `2px solid ${cssVar('backgroundHeavy')}`,
    outlineOffset: '-2px',
  },
});

const addFilterStyles = css(p12Medium, {
  display: 'flex',
  alignItems: 'center',
  background: cssVar('backgroundDefault'),
  gap: 2,
  borderRadius,
  padding: '4px 8px 4px 4px',
  svg: {
    width: 16,
  },
  '&:hover': {
    background: cssVar('backgroundHeavy'),
  },
});

const dropdownMenuContainer = css({
  marginTop: '-2px',
  marginBottom: '-4px',
  '& #filter-dropdown': {
    padding: 0,
    height: '20px',
    backgroundColor: cssVar('backgroundDefault'),
    border: 'none',
  },
});

export const Filters = () => {
  const controller = useNotebookWithIdState((s) => s.controller!);
  // eslint-disable-next-line no-shadow
  const { addFilter } = useNotebookMetaData(({ addFilter }) => {
    return { addFilter };
  });
  const { filters, resetFilter, hasIntegrations } = useFilters(controller);
  const { notebookId } = useNotebookRoute();
  const [{ data: notebookMetaData }] = useGetNotebookMetaQuery({
    variables: { id: notebookId },
  });
  const isReadOnly = !(
    notebookMetaData?.getPadById?.myPermissionType === 'WRITE' ||
    notebookMetaData?.getPadById?.myPermissionType === 'ADMIN'
  );
  console.log('filters', filters);

  const setFilterValue = useCallback(
    (
      filter: EditableFilter<FilterType>,
      value?: EditableFilter<FilterType>['value']
    ) => {
      const integrationEntry = controller.getEntryFromId(filter.integrationId);

      assert(integrationEntry != null);
      const [block, path] = integrationEntry;

      const newFilters = filters.map((f) => {
        if (f.id === filter.id) {
          return {
            ...filter,
            value,
          };
        }
        return f;
      }) as SerializedFilter[];

      controller.apply({
        type: 'set_node',
        path,
        properties: omit(
          block,
          'children'
        ) satisfies Partial<IntegrationTypes.IntegrationBlock>,
        newProperties: {
          ...omit(block, 'children'),
          filters: newFilters,
          timeOfLastRun: null,
        } satisfies Partial<IntegrationTypes.IntegrationBlock>,
      });
    },
    [controller, filters]
  );

  if (!isFlagEnabled('INTEGRATION_FILTERS')) return null;
  if (isReadOnly) return null;
  if (!hasIntegrations) return null;

  return (
    <div css={filtersContainer}>
      {filters?.length === 0 && !isReadOnly && (
        <button css={addFilterStyles} onClick={addFilter}>
          <Add />
          <span>Add filter</span>
        </button>
      )}
      {filters?.map((filter) => {
        return (
          <FilterView
            key={`${filter.filterName}-${filter.columnId}`}
            notebookId={notebookId}
            filter={filter}
            isReadOnly={isReadOnly}
            resetFilter={resetFilter}
            setFilterValue={setFilterValue}
          />
        );
      })}
    </div>
  );
};

const FilterView = <T extends FilterType>({
  filter,
  notebookId,
  isReadOnly,
  resetFilter,
  setFilterValue,
}: {
  filter: EditableFilter<T>;
  notebookId: string;
  isReadOnly: boolean;
  resetFilter: (_: EditableFilter<FilterType>) => void;
  setFilterValue: (
    _: EditableFilter<FilterType>,
    value?: EditableFilter<FilterType>['value']
  ) => void;
}) => {
  const computer = useComputer(notebookId);
  const column = computer.getBlockIdResult$.use(`${filter.columnId}`);
  const [columnValues, setColumnValues] = useState<
    Set<string | boolean | number | Date>
  >(new Set());
  const [selectedValue, setSelectedValue] = useState<FilterType | undefined>(
    filter.value as FilterType
  );

  const result = z
    .object({
      type: z.literal('computer-result'),
      result: z.object({
        type: z.object({
          kind: z.literal('column'),
          cellType: z.object({
            kind: z.literal('date'),
            date: z.enum([
              'undefined',
              'year',
              'quarter',
              'month',
              'week',
              'day',
              'hour',
              'minute',
              'second',
              'millisecond',
            ]),
          }),
        }),
      }),
    })
    .safeParse(column);

  const specificity: Time.Specificity | undefined = result.success
    ? result.data.result.type.cellType.date
    : undefined;

  useEffect(() => {
    if (column?.type === 'computer-result' && column?.result) {
      if (column.result.type.kind === 'column') {
        const columnResult = column.result as Result<'column'>;
        (async () => {
          for await (const value of columnResult.value()) {
            if (typeof value === 'string' && filter.type === 'string') {
              setColumnValues((prev) => new Set([...prev, value]));
            } else if (isDeciNumberInput(value) && filter.type === 'number') {
              setColumnValues((prev) => {
                const existingValue = [...prev].find((v) => isEqual(v, value));
                if (existingValue) {
                  return prev;
                }
                return new Set([...prev, value]);
              });
            } else if (
              typeof value === 'boolean' &&
              filter.type === 'boolean'
            ) {
              setColumnValues((prev) => new Set([...prev, value as boolean]));
            } else if (typeof value === 'bigint' && filter.type === 'date') {
              setColumnValues(
                (prev) => new Set([...prev, new Date(Number(value))])
              );
            } else {
              throw new Error('Unsupported filter type');
            }
          }
        })();
      }
    }
  }, [column, filter.type]);

  const convertedColumnValues = useMemo(() => {
    return Array.from(columnValues).map(
      (columnValue: string | number | boolean | Date) =>
        ({
          id: columnValue.toString(),
          item: columnValue.toString(),
        } as SelectItems)
    );
  }, [columnValues]);

  const filterString =
    filter.type === 'date' && filter.value
      ? ''
      : // format(new Date(filter.value[0]), 'yyyy-MM-dd')
        filter?.value?.toString();

  const [startDate, setStartDate] = useState<Date | null>(new Date());
  const [endDate, setEndDate] = useState<Date | null>(null);
  const onChange = (dates: [Date | null, Date | null]) => {
    const [start, end] = dates;
    setStartDate(start);
    setEndDate(end);
  };

  const [open, setOpen] = useState(false);
  if (filter.type === 'date') {
    // const sortedColumnValues = Array.from(columnValues).sort(
    //   (a, b) => (a as Date).getTime() - (b as Date).getTime()
    // );
    // const handleChange = ([start, end]: [string, string]) => {
    //   setFilterValue(filter, [new Date(start), new Date(end)]);
    //   setDatePickerOpen(false);
    // };
    // const minDate = sortedColumnValues[0] as Date;
    // const maxDate = sortedColumnValues[sortedColumnValues.length - 1] as Date;

    return (
      <div>
        <div
          key={`${filter.filterName}-${filter.columnId}`}
          css={filterWrapper}
        >
          <span css={filterName}>{filter.filterName}</span>
          <div css={datePickerWrapper}>
            <DatePicker
              selected={startDate}
              onChange={(dates) => {
                console.log('onChange', dates);
                onChange(dates);
              }}
              startDate={startDate}
              endDate={endDate}
              selectsRange
              onCalendarClose={() => {
                console.log('onCalendarClose');
              }}
            />
          </div>
          {!isReadOnly && (
            <button
              css={filterDelete}
              onClick={() => {
                resetFilter(filter);
                setSelectedValue(undefined);
              }}
            >
              <Close />
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div key={`${filter.filterName}-${filter.columnId}`} css={filterWrapper}>
        <span css={filterName}>{filter.filterName}</span>
        <span css={filterComparison}>is</span>
        <span
          css={css(filterValue, {
            color:
              filterString === undefined ? cssVar('textDisabled') : 'inherit',
          })}
        >
          <div css={dropdownMenuContainer}>
            <DropdownMenu
              open={open}
              setOpen={setOpen}
              onExecute={(columnValue) => {
                const filterColumnValue = [...columnValues].find(
                  (col) => col.toString() === columnValue.item
                );
                setFilterValue(filter, filterColumnValue);
                setSelectedValue(filterColumnValue);
                setOpen(false);
              }}
              items={convertedColumnValues}
              selectedId={selectedValue?.toString()}
              isCombobox
              removeMinWidth
            >
              <DropdownFieldTrigger
                id={'filter-dropdown'}
                icon={filter.type === 'date' ? <Calendar /> : <Filter />}
                showCaret={false}
              >
                {selectedValue?.toString() ?? 'Select'}
              </DropdownFieldTrigger>
            </DropdownMenu>
          </div>
        </span>
        {!isReadOnly && (
          <button
            css={filterDelete}
            onClick={() => {
              resetFilter(filter);
              setSelectedValue(undefined);
            }}
          >
            <Close />
          </button>
        )}
      </div>
    </div>
  );
};
