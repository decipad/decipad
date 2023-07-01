import { AutocompleteName } from '@decipad/computer';
import { useTEditorRef } from '@decipad/editor-types';
import { onDragStartSmartRef } from '@decipad/editor-utils';
import { useComputer } from '@decipad/react-contexts';
import { EditorSidebar, NumberCatalog as UINumberCatalog } from '@decipad/ui';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useOnDragEnd } from '../utils/useDnd';
import { catalogItems } from './catalogItems';
import { selectCatalogNames } from './selectCatalogNames';
import { toVar } from './toVar';

const catalogDebounceTimeMs = 1_000;

export function NumberCatalog() {
  const editor = useTEditorRef();
  const onDragStart = useMemo(() => onDragStartSmartRef(editor), [editor]);
  const onDragEnd = useOnDragEnd();

  const computer = useComputer();

  const catalog = useMemo(() => catalogItems(editor), [editor]);
  const items = computer.getNamesDefined$.useWithSelectorDebounced(
    catalogDebounceTimeMs,
    useCallback(
      (_items: AutocompleteName[]) => {
        return catalog(selectCatalogNames(_items).map(toVar));
      },
      [catalog]
    )
  );

  const [search, setSearch] = useState('');
  const [filteredItems, setFilteredItems] = useState([]);

  useEffect(() => {
    // Filter the items array based on the filter value
    const filtered = items.filter((item) =>
      item.name.toLowerCase().includes(search)
    );
    setFilteredItems(filtered);
  }, [items, search]);

  return (
    <EditorSidebar
      items={filteredItems}
      search={search}
      setSearch={setSearch}
      children={
        <UINumberCatalog
          items={filteredItems}
          onDragStart={onDragStart}
          onDragEnd={onDragEnd}
        />
      }
    />
  );
}
