import { slimBlockWidth } from 'libs/ui/src/styles/editor-layout';
import styled from '@emotion/styled';
import type { HTMLAttributes } from 'react';
import { useState } from 'react';

// eslint-disable-next-line import/no-extraneous-dependencies
import { cssVar } from '@decipad/ui';
import { ListFilterIcon } from 'lucide-react';
import { TimePeriod, FiltersButton, FiltersButtonGroup } from './TimePeriod';
import { useHasBlock } from '@decipad/editor-hooks';

export const GlobalFilters = (props: HTMLAttributes<HTMLDivElement>) => {
  const [isFiltersOpen, setIsFiltersOpen] = useState(true);

  const handleOnChange = (
    startDate: Date | null,
    endDate: Date | null,
    compareStartDate: Date | null,
    compareEndDate: Date | null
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
  };

  const handleFilterToggle = () => {
    setIsFiltersOpen(!isFiltersOpen);
  };

  const hasBlock = useHasBlock('integration-block');

  // Hide filters if there is no integration block
  if (!hasBlock) return null;

  return (
    <EditorContainer {...props}>
      <FiltersContainer>
        <TimePeriod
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
