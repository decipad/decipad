import { useNotebookWithIdState } from '@decipad/notebook-state';
import { css } from '@emotion/react';
import { z } from 'zod';
import {
  cssVar,
  DatePickerWrapper,
  DropdownFieldTrigger,
  DropdownMenu,
  p13Medium,
  SelectItems,
} from '@decipad/ui';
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

const filterWrapper = css(p13Medium, {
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
  paddingBottom: '2px',
});
const filterValue = css(filterChild, {
  minWidth: '150px',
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

const addFilterStyles = css(p13Medium, {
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
  marginBottom: '-2px',
  '& #filter-dropdown': {
    paddingTop: '2px',
    paddingBottom: '2px',
    height: '20px',
    backgroundColor: cssVar('backgroundDefault'),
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
  const [columnValues, setColumnValues] = useState<Set<FilterType>>(new Set());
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
              setColumnValues(
                (prev) => new Set([...prev, value as FilterType])
              );
            } else if (isDeciNumberInput(value) && filter.type === 'number') {
              setColumnValues((prev) => {
                const existingValue = [...prev].find((v) => isEqual(v, value));
                if (existingValue) {
                  return prev;
                }
                return new Set([...prev, value as FilterType]);
              });
            } else if (
              typeof value === 'boolean' &&
              filter.type === 'boolean'
            ) {
              setColumnValues(
                (prev) => new Set([...prev, value as FilterType])
              );
            } else if (typeof value === 'bigint' && filter.type === 'date') {
              setColumnValues(
                (prev) =>
                  new Set([...prev, new Date(Number(value)) as FilterType])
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
      (columnValue: FilterType) =>
        ({
          id: columnValue.toString(),
          item: columnValue.toString(),
        } as SelectItems)
    );
  }, [columnValues]);

  const filterString =
    filter.type === 'date' && filter.value
      ? format(new Date(filter.value.time), 'yyyy-MM-dd')
      : filter?.value?.toString();

  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const datePickerRef = useRef<HTMLDivElement>(null);
  const onWindowKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!datePickerOpen) return;
      switch (true) {
        case event.key === 'Escape':
          setDatePickerOpen(false);
          break;
      }
    },
    [datePickerOpen, setDatePickerOpen]
  );

  const onWindowClick = useCallback((event: Event) => {
    const datePickerPopper = document.getElementsByClassName(
      'react-datepicker-popper'
    )[0];
    const isClickOutsideDatePicker =
      datePickerRef.current &&
      !datePickerRef.current.contains(event.target as Node);
    const isClickOutsideDatePickerPopper =
      datePickerPopper && !datePickerPopper.contains(event.target as Node);

    if (isClickOutsideDatePicker && isClickOutsideDatePickerPopper) {
      setDatePickerOpen(false);
    }
  }, []);
  useWindowListener('keydown', onWindowKeyDown);
  useWindowListener('click', onWindowClick);

  if (filter.type === 'date') {
    const sortedColumnValues = Array.from(columnValues).sort(
      (a, b) => (a as Date).getTime() - (b as Date).getTime()
    );
    // const x = Array.from(columnValues).map(
    //   (columnValue: FilterType) =>
    //     ({
    //       id: columnValue.toString(),
    //       item: columnValue.toString(),
    //     } as SelectItems)
    // );

    const time = filter.value?.time;
    const showTimeSelect = ['hour', 'minute', 'second', 'millisecond'].includes(
      specificity!
    );

    const handleChange = (newValue: string) => {
      if (!specificity) throw new Error('Specificity is undefined');
      setFilterValue(filter, {
        time: new Date(newValue).getTime(),
        specificity: specificity,
      });
      setDatePickerOpen(false);
    };
    const minDate = sortedColumnValues[0] as Date;
    const maxDate = sortedColumnValues[sortedColumnValues.length - 1] as Date;

    return (
      <div>
        <div
          key={`${filter.filterName}-${filter.columnId}`}
          css={filterWrapper}
        >
          <span css={filterName}>{filter.filterName}</span>
          <div css={datePickerWrapper}>
            <DatePickerWrapper
              open={datePickerOpen}
              value={filterString ?? ''}
              onChange={handleChange}
              granularity={specificity}
              minDate={minDate}
              maxDate={maxDate}
              customInput={
                <>
                  <div
                    onClick={() => {
                      setDatePickerOpen(!datePickerOpen);
                    }}
                    ref={datePickerRef}
                  >
                    <DropdownFieldTrigger
                      id={`${filter.filterName}-${filter.columnId}`}
                      children={filterString || 'Select date...'}
                    />
                  </div>
                </>
              }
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

  const [open, setOpen] = useState(false);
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
            >
              <DropdownFieldTrigger id={'filter-dropdown'}>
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
