import { slimBlockWidth } from 'libs/ui/src/styles/editor-layout';
import styled from '@emotion/styled';
import { useState } from 'react';

// eslint-disable-next-line import/no-extraneous-dependencies
import { cssVar } from '@decipad/ui';
import { ListFilterIcon } from 'lucide-react';
import {
  TimePeriod,
  FiltersButton,
  FiltersButtonGroup,
  Interval,
  LastPeriod,
  DEFAULT_INTERVAL,
  DEFAULT_LAST_PERIOD,
} from './TimePeriod';
import { useHasBlock } from '@decipad/editor-hooks';
import { RootEditor } from '@decipad/editor-types';
import { useNamesDefined } from '@decipad/editor-components';
import { useSearchParams } from 'react-router-dom';

export const GlobalFilters = ({ editor, ...props }: { editor: RootEditor }) => {
  const [isFiltersOpen, setIsFiltersOpen] = useState(true);
  const namesDefined = useNamesDefined({ enabled: true });

  const [searchParams, setSearchParams] = useSearchParams();

  const handleOnChange = (
    startDate: Date | null,
    endDate: Date | null,
    compareStartDate: Date | null,
    compareEndDate: Date | null,
    interval: Interval,
    lastPeriod: LastPeriod
  ) => {
    // TODO: Implement saving to calculator
    console.info(
      'startDate, endDate:\n',
      startDate?.toISOString().slice(0, 10),
      '\n',
      endDate?.toISOString().slice(0, 10),
      '\nCompare:\n',
      compareStartDate?.toISOString().slice(0, 10),
      '\n',
      compareEndDate?.toISOString().slice(0, 10)
    );

    const newParams = {
      FilterStartDate: startDate?.toISOString().slice(0, 10) ?? '',
      FilterInterval: interval,
      FilterLastPeriod: lastPeriod,
    };

    // Only navigate if any filter values have changed
    if (
      searchParams.get('FilterStartDate') !== newParams.FilterStartDate ||
      searchParams.get('FilterInterval') !== newParams.FilterInterval ||
      searchParams.get('FilterLastPeriod') !== newParams.FilterLastPeriod
    ) {
      setSearchParams(newParams, { replace: false });
    }

    if (editor) {
      const definedVariables = namesDefined.find((name) =>
        ['FilterStartDate', 'FilterInterval', 'FilterLastPeriod'].includes(
          name.name
        )
      );
      if (definedVariables) {
        console.log(definedVariables);
        return;
      }

      // editor.apply({
      //   type: 'insert_node',
      //   path: [DATA_TAB_INDEX, 0],
      //   node: {
      //     id: nanoid(),
      //     type: ELEMENT_VARIABLE_DEF,
      //     variant: 'expression',
      //     coerceToType: {
      //       kind: 'date',
      //       date: 'day',
      //     },
      //     children: [
      //       {
      //         id: nanoid(),
      //         type: ELEMENT_CAPTION,
      //         children: [{ text: newVariableName }],
      //       },
      //       {
      //         id: nanoid(),
      //         type: ELEMENT_EXPRESSION,
      //         children: [{ text: `${startDate?.toISOString().slice(0, 10)}` }],
      //       },
      //     ],
      //   },
      // });
    } else {
      console.error('No editor found');
    }

    // controller.apply({
    //   type: 'insert_node',
    //   path: [1, 0],
    //   node: {
    //     id: newVariableName,
    //     type: ELEMENT_DATA_TAB_CHILDREN,
    //     children: codeEditor.children[0].children,
    //   },
    // });
  };

  const handleFilterToggle = () => {
    setIsFiltersOpen(!isFiltersOpen);
  };

  const hasBlock = useHasBlock('integration-block');

  // Hide filters if there is no integration block
  if (!hasBlock) return null;

  const startDate =
    searchParams.get('FilterStartDate') ??
    new Date().toISOString().split('T')[0];

  // TODO: Add validation
  const interval =
    (searchParams.get('FilterInterval') as Interval) ?? DEFAULT_INTERVAL;

  // TODO: Add validation
  const lastPeriod =
    (searchParams.get('FilterLastPeriod') as LastPeriod) ?? DEFAULT_LAST_PERIOD;

  return (
    <EditorContainer {...props}>
      <FiltersContainer>
        <TimePeriod
          startDate={startDate}
          interval={interval}
          lastPeriod={lastPeriod}
          onChange={handleOnChange}
          style={{
            transform: isFiltersOpen ? 'translateX(0)' : 'translateX(10px)',
            opacity: isFiltersOpen ? 1 : 0,
            visibility: isFiltersOpen ? 'visible' : 'hidden',
            transition:
              'transform 0.2s ease, opacity 0.2s ease, visibility 0.2s ease',
          }}
        />

        <FiltersButtonGroup>
          <FiltersButton onClick={handleFilterToggle}>
            <div
              style={{
                position: 'absolute',
                top: '-4px',
                right: '-4px',
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                backgroundColor: cssVar('stateDangerBackground'),
                transition: 'opacity 0.2s ease',
                opacity: isFiltersOpen ? 0 : 1,
              }}
            />
            <ListFilterIcon size={16} />
          </FiltersButton>
        </FiltersButtonGroup>
      </FiltersContainer>
    </EditorContainer>
  );
};

const EditorContainer = styled.div({
  width: slimBlockWidth,
  margin: '0 auto',
  marginTop: '-28px',
});

const FiltersContainer = styled(FiltersButtonGroup)`
  display: flex;
  width: 100%;
  justify-content: end;
  gap: 12px;
`;
