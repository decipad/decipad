import { MyEditor, useTEditorRef } from '@decipad/editor-types';
import { onDragStartSmartRef } from '@decipad/editor-utils';
import { isFlagEnabled } from '@decipad/feature-flags';
import { AutocompleteName } from '@decipad/computer';
import { useComputer } from '@decipad/react-contexts';
import { delayValueTimeout } from '@decipad/react-utils';
import { NumberCatalog as UINumberCatalog } from '@decipad/ui';
import { useEffect, useMemo, useState } from 'react';
import { debounceTime } from 'rxjs';

type NamesObservable = { name: string; blockId: string };

type NamesObservableWithType = NamesObservable & {
  type: string;
};

type ReducedEditorItem = {
  type: string;
  id: string;
  children: { text?: string }[];
};
const headingTags = ['h2', 'h3'];

function reduceChildren(items: MyEditor['children']) {
  return items.reduce((acc, curr) => {
    const reducedChildren: MyEditor['children'] =
      curr.children && Array.isArray(curr.children)
        ? reduceChildren(curr.children as MyEditor['children'])
        : ([] as unknown as MyEditor['children']);

    const newEditorItem =
      curr.type && curr.id
        ? [
            {
              type: curr.type,
              id: curr.id,
              children: curr.children,
            },
          ]
        : [];

    return [
      ...acc,
      ...newEditorItem,
      ...reducedChildren,
    ] as MyEditor['children'];
  }, [] as unknown as MyEditor['children']);
}

export function NumberCatalog() {
  const editor = useTEditorRef();
  const onDragStart = useMemo(() => onDragStartSmartRef(editor), [editor]);

  const computer = useComputer();
  const [names, setNames] = useState<NamesObservable[]>([]);

  const editorNamesHeadings = reduceChildren(
    editor.children
  ) as ReducedEditorItem[];

  const namesAndHeadings: NamesObservableWithType[] =
    editorNamesHeadings.reduce((acc, curr) => {
      const matchingName = names.find((name) => name.blockId === curr.id);

      const matchingNameItem = matchingName
        ? [
            {
              name: matchingName.name,
              blockId: matchingName.blockId,
              type: curr.type,
            },
          ]
        : ([] as NamesObservableWithType[]);

      const headingItem: NamesObservableWithType[] | undefined =
        headingTags.includes(curr.type) && curr.children[0].text
          ? [{ name: curr.children[0].text, blockId: curr.id, type: curr.type }]
          : undefined;

      const newNameHeadingItem = headingItem || matchingNameItem || undefined;

      return newNameHeadingItem ? [...acc, ...newNameHeadingItem] : acc;
    }, [] as NamesObservableWithType[]);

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
