import { useTEditorRef } from '@decipad/editor-types';
import { onDragStartSmartRef } from '@decipad/editor-utils';
import { isFlagEnabled } from '@decipad/feature-flags';
import { AutocompleteName } from '@decipad/computer';
import { useComputer } from '@decipad/react-contexts';
import { delayValueTimeout } from '@decipad/react-utils';
import { NumberCatalog as UINumberCatalog } from '@decipad/ui';
import { ComponentProps, useEffect, useMemo, useState } from 'react';
import { debounceTime } from 'rxjs';

type NamesProp = ComponentProps<typeof UINumberCatalog>['items'];

type NamesObservable = { name: string; blockId: string };

export function NumberCatalog() {
  const editor = useTEditorRef();
  const onDragStart = useMemo(() => onDragStartSmartRef(editor), [editor]);

  const computer = useComputer();
  const [names, setNames] = useState<NamesObservable[]>([]);

  const headingTags = ['h1', 'h2', 'h3'];

  const namesAndHeadings = names.reduce(
    (acc: NamesProp, curr: { name: string; blockId: string }) => {
      const blockIndex = editor.children.findIndex(
        (child) => child.id === curr.blockId
      );

      const editorChildrenBeforeIndex = editor.children.slice(0, blockIndex);

      const accHeadings = acc.filter((item) => headingTags.includes(item.type));

      const headings = editorChildrenBeforeIndex.filter(
        (child) =>
          headingTags.includes(child.type) &&
          accHeadings.findIndex((accItem) => accItem.blockId === child.id) ===
            -1
      );

      return [
        ...acc,
        ...(headings
          ? headings.map((heading) => {
              return {
                name: heading.children[0].text as string,
                blockId: heading.id,
                type: heading.type,
              };
            })
          : ([] as NamesProp)),
        { name: curr.name, blockId: curr.blockId, type: 'number' },
      ];
    },
    [] as NamesProp
  );

  useEffect(() => {
    const sub = computer.getNamesDefined$
      .observeWithSelector(selectCatalogNames)
      .pipe(debounceTime(delayValueTimeout))
      .subscribe(setNames);
    return () => {
      sub.unsubscribe();
    };
  }, [computer]);

  if (!isFlagEnabled('NUMBER_CATALOG')) {
    return null;
  }

  return <UINumberCatalog items={namesAndHeadings} onDragStart={onDragStart} />;
}

function selectCatalogNames(items: AutocompleteName[]) {
  return items.flatMap(({ kind, type, name, blockId }) => {
    if (
      kind === 'variable' &&
      name &&
      blockId &&
      ['boolean', 'date', 'number', 'string', 'range'].includes(type.kind)
    ) {
      return [{ name, blockId }];
    }

    return [];
  });
}
