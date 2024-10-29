import { EditableFilter, useFilters } from '@decipad/editor-hooks';
import { Button, cssVar, MenuItem, MenuList, p13Medium } from '@decipad/ui';
import { useNotebookWithIdState } from '@decipad/notebook-state';
import { useCallback, useState } from 'react';
import { css } from '@emotion/react';
import {
  Add,
  Duplicate,
  Edit,
  Ellipsis,
  Trash,
  Filter as FilterIcon,
} from 'libs/ui/src/icons';
import { DraftFilter, newFilterSymbol, NewFilterSymbol } from './DraftFiler';

const titleStyles = css([
  p13Medium,
  {
    color: cssVar('textHeavy'),
  },
]);

export const buttonContainerStyles = css({
  display: 'flex',
  justifyContent: 'flex-start',
  gap: '8px',
  '> button': {
    flex: '0 0 auto',
  },
});

const addButtonContainerStyles = css(buttonContainerStyles, {
  button: {
    paddingLeft: 0,
  },
  svg: {
    width: 32,
    padding: 8,
  },
});

const filterListStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '10px',
});

const filterListItemStyles = css({
  display: 'flex',
  gap: '4px',
  alignItems: 'center',
});

const filterMenuHandleStyles = css({
  width: 32,
  height: 32,
  padding: 8,
});

const filterIconStyles = css({
  width: 32,
  padding: 8,
});

const filterNameStyles = css(p13Medium, {
  fontWeight: 400,
  flex: '1',
});

const FilterListItem = ({
  filter,
  deleteFilter,
  editingFilterId,
  setEditingFilterId,
}: {
  filter: EditableFilter;
  deleteFilter: (filter: EditableFilter) => void;
  editingFilterId?: string | NewFilterSymbol;
  setEditingFilterId: (id?: string | NewFilterSymbol) => void;
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = (
    <div css={filterMenuHandleStyles} onClick={() => setMenuOpen((x) => !x)}>
      <Ellipsis />
    </div>
  );

  const isBeingEdited = editingFilterId === filter.id;
  const handleEdit = useCallback(() => {
    setEditingFilterId(filter.id);
  }, []);

  return isBeingEdited ? (
    <DraftFilter
      initialFilter={filter}
      setEditingFilterId={setEditingFilterId}
    />
  ) : (
    <div css={filterListItemStyles}>
      <FilterIcon css={filterIconStyles} />
      <div css={filterNameStyles}>
        <span>{filter.filterName}</span>
      </div>
      {
        <MenuList
          root
          open={menuOpen}
          onChangeOpen={setMenuOpen}
          trigger={menuButton}
          dropdown
          side="right"
        >
          <MenuItem icon={<Edit />} onClick={handleEdit}>
            Edit
          </MenuItem>
          <MenuItem
            icon={<Duplicate />}
            onClick={() => {
              // TODO add a filter that copies this one?
            }}
          >
            Duplicate
          </MenuItem>
          <MenuItem icon={<Trash />} onClick={() => deleteFilter(filter)}>
            Delete
          </MenuItem>
        </MenuList>
      }
    </div>
  );
};

const FilterList = ({
  filters,
  deleteFilter,
  editingFilterId,
  setEditingFilterId,
}: {
  filters: EditableFilter[];
  deleteFilter: (filter: EditableFilter) => void;
  editingFilterId?: string | NewFilterSymbol;
  setEditingFilterId: (id?: string | NewFilterSymbol) => void;
}) => {
  return (
    <div css={filterListStyles}>
      {filters.map((filter, i) => {
        return (
          <FilterListItem
            key={i}
            filter={filter}
            deleteFilter={deleteFilter}
            editingFilterId={editingFilterId}
            setEditingFilterId={setEditingFilterId}
          />
        );
      })}
    </div>
  );
};

export const Filters = () => {
  const controller = useNotebookWithIdState((s) => s.controller!);
  // TODO remove empty filter
  const [editingFilterId, setEditingFilterId] = useState<
    string | NewFilterSymbol
  >();
  const { filters, deleteFilter } = useFilters(controller);

  // TODO give filter a name
  return (
    <>
      <div css={titleStyles}>Filters</div>
      <FilterList
        filters={filters}
        deleteFilter={deleteFilter}
        editingFilterId={editingFilterId}
        setEditingFilterId={setEditingFilterId}
      />
      {editingFilterId === newFilterSymbol ? (
        <DraftFilter
          initialFilter={{}}
          setEditingFilterId={setEditingFilterId}
        />
      ) : (
        <div css={addButtonContainerStyles}>
          <Button
            type="text"
            onClick={() => setEditingFilterId(newFilterSymbol)}
            testId="add-filter"
          >
            <Add /> Add Filter
          </Button>
        </div>
      )}
    </>
  );
};
