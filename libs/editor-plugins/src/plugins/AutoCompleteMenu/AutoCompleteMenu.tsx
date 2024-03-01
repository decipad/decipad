import {
  AutocompleteName,
  getBuiltinsForAutocomplete,
} from '@decipad/remote-computer';
import {
  DECORATE_AUTO_COMPLETE_MENU,
  PlateComponent,
  useMyEditorRef,
} from '@decipad/editor-types';
import type { AutocompleteDecorationProps } from '@decipad/editor-utils';
import { useComputer } from '@decipad/react-contexts';
import { useWindowListener } from '@decipad/react-utils';
import {
  ACItemType,
  AutoCompleteMenu as UIAutoCompleteMenu,
} from '@decipad/ui';
import sortBy from 'lodash/sortBy';
import { ComponentProps, useCallback, useRef, useState } from 'react';
import { useFocused, useSelected } from 'slate-react';
import { commitAutocompleteItem } from './commitAutocompleteItem';
import { useTableCaption } from './useTableCaption';
import { getPluginOptions } from '@udecode/plate-common';
import { AutoCompletePlugin } from './types';

const localNamesFirst = (names: AutocompleteName[]): AutocompleteName[] =>
  sortBy(names, (name) => (name.isLocal ? 0 : 1));

const autoCompleteDebounceMs = 500;

const selectNames = (
  names: AutocompleteName[]
): ComponentProps<typeof UIAutoCompleteMenu>['identifiers'] => {
  return [...localNamesFirst(names), ...getBuiltinsForAutocomplete()].flatMap(
    (n) => ({
      kind: n.kind,
      identifier: n.name,
      inTable: n.inTable,
      type: n.type.kind as ACItemType,
      blockId: n.blockId,
      columnId: n.columnId,
      explanation: n.explanation,
      syntax: n.syntax,
      example: n.example,
      formulaGroup: n.formulaGroup,
    })
  );
};

export type MenuItem = Parameters<
  NonNullable<ComponentProps<typeof UIAutoCompleteMenu>['onExecuteItem']>
>[0];

export const AutoCompleteMenu: PlateComponent<{
  leaf: AutocompleteDecorationProps;
}> = (props) => {
  const {
    attributes,
    children,
    leaf: { variableInfo },
  } = props;

  const word = variableInfo.variableName;

  const selected = useSelected();
  const focused = useFocused();
  const editor = useMyEditorRef();

  const { filterItems } = getPluginOptions<AutoCompletePlugin>(
    editor as any,
    DECORATE_AUTO_COMPLETE_MENU
  );

  const [menuSuppressed, setMenuSuppressed] = useState(false);
  const menuOpenRef = useRef(false);
  const showAutoComplete = selected && focused && word && !menuSuppressed;

  const onGlobalKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (showAutoComplete && menuOpenRef.current && !event.shiftKey) {
        switch (event.key) {
          case 'Escape':
            setMenuSuppressed(true);
            event.stopPropagation();
            event.preventDefault();
            break;
        }
      }
    },
    [showAutoComplete]
  );
  useWindowListener('keydown', onGlobalKeyDown, true);

  const onExecuteItem = useCallback(
    (item: MenuItem) => {
      if (!showAutoComplete || !variableInfo) return;

      commitAutocompleteItem(editor, variableInfo, item);
    },
    [editor, showAutoComplete, variableInfo]
  );

  if (showAutoComplete) {
    return (
      <span {...attributes}>
        <AutoCompleteWrapper
          search={word}
          filterItems={filterItems}
          blockId={variableInfo?.blockId ?? ''}
          onExecuteItem={onExecuteItem}
          openRef={menuOpenRef}
          isInTableCell={filterItems != null}
        />
        {children}
      </span>
    );
  }

  return <span {...attributes}>{children}</span>;
};

/** Subscribes to getNamesDefined$ only when necessary */
const AutoCompleteWrapper = ({
  blockId,
  ...props
}: { blockId: string } & Omit<
  ComponentProps<typeof UIAutoCompleteMenu>,
  'identifiers'
>) => {
  const identifiers = useComputer().getNamesDefined$.useWithSelectorDebounced(
    autoCompleteDebounceMs,
    selectNames,
    blockId
  );

  const isInTable = useTableCaption();

  if (!identifiers.length) {
    return null;
  }

  return (
    <UIAutoCompleteMenu
      isInTable={isInTable}
      identifiers={identifiers}
      {...props}
    />
  );
};
