import { dequal } from 'dequal';
import {
  ComponentProps,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  combineLatestWith,
  concat,
  debounceTime,
  distinctUntilChanged,
  filter,
  map,
  of,
} from 'rxjs';
import { Path } from 'slate';

import { MyElement, useTEditorRef } from '@decipad/editor-types';
import { onDragStartSmartRef } from '@decipad/editor-utils';
import { css } from '@emotion/react';
import { getNode, isElement } from '@udecode/plate';

import {
  EditorChangeContext,
  useComputer,
  useEditorChange,
} from '@decipad/react-contexts';
import {
  NumberCatalog as UINumberCatalog,
  cssVar,
  smallDesktopLandscapeQuery,
} from '@decipad/ui';

import { catalogItems } from '../NumberCatalog/catalogItems';
import { selectCatalogNames } from '../NumberCatalog/selectCatalogNames';
import { toVar } from '../NumberCatalog/toVar';
import { useOnDragEnd } from '../utils/useDnd';

import Insert from './Insert/Insert';
import Modelling from './Modelling/Modelling';

const debounceEditorChangesMs: number = 1_000;

export const DynamicSidebar = () => {
  const [view, setView] = useState<string>('Insert');
  const [, setBlock] = useState<MyElement | undefined>();
  const [search, setSearch] = useState<string>('');
  const [activeBlockPath, setActiveBlockPath] = useState<Path | undefined>(
    undefined
  );
  const [items, setItems] = useState<
    ComponentProps<typeof UINumberCatalog>['items']
  >([]);

  const editor = useTEditorRef();
  const onDragStart = useMemo(() => onDragStartSmartRef(editor), [editor]);
  const onDragEnd = useOnDragEnd();

  const computer = useComputer();

  const editorChanges = useContext(EditorChangeContext);

  useEffect(() => {
    const catalog = catalogItems(editor);
    const editorChanges$ = concat(of(undefined), editorChanges);
    const sub = editorChanges$
      .pipe(
        combineLatestWith(
          concat(
            of(undefined),
            computer.getNamesDefined$.observeWithSelector(selectCatalogNames)
          )
        ),
        debounceTime(debounceEditorChangesMs),
        map(([, e]) => Array.isArray(e) && e.map(toVar)),
        filter(Boolean),
        map(catalog),
        distinctUntilChanged((cur, next) => dequal(cur, next))
      )
      .subscribe(setItems);
    return () => sub.unsubscribe();
  }, [computer, editor, editorChanges]);

  useEditorChange(setBlock, (editor): MyElement | undefined => {
    const path = editor.selection?.focus?.path;

    if (path) {
      const firstBlockPath = [path[0]];
      setActiveBlockPath(firstBlockPath);
      const node = getNode(editor, firstBlockPath);
      if (node && isElement(node)) {
        return node;
      }
    }
    return undefined;
  });

  const lastElemPath: Path | undefined = [editor.children.length - 1];
  const MENU: string[] = ['Insert', 'Modelling', 'Style', 'Settings'];

  return (
    <div css={dynamic_sidebar}>
      <div css={dynamic_sidebar__content}>
        <div data-testid="dynamic-sidebar_nav" css={dynamic_sidebar__nav}>
          {MENU.map((option) => (
            <button
              css={css(
                dynamic_sidebar__nav__btn,
                view === option && { opacity: 1 }
              )}
              data-testid={'sidebar-nav-btn-' + option}
              onClick={() => {
                setView(option);
                setSearch('');
              }}
              key={'sidebar-nav-btn-' + option}
            >
              {option}
            </button>
          ))}
        </div>

        <div css={dynamic_sidebar__items}>
          {view !== 'Settings' && (
            <input
              type="text"
              data-testid="dynamic-sidebar__search"
              css={dynamic_sidebar__search}
              placeholder="Search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          )}

          {view === 'Modelling' && (
            <Modelling
              items={items}
              search={search}
              onDragStart={onDragStart}
              onDragEnd={onDragEnd}
            />
          )}

          {view === 'Insert' && (
            <Insert
              computer={computer}
              editor={editor}
              search={search}
              path={activeBlockPath || lastElemPath}
            />
          )}
        </div>
      </div>
    </div>
  );
};

const dynamic_sidebar = css({
  position: 'fixed',
  width: '400px',
  minWidth: ' 400px',
  right: 0,
  top: 66,
  zIndex: '1',
  [smallDesktopLandscapeQuery]: {
    display: 'none',
  },
});

const dynamic_sidebar__content = css({
  position: 'fixed',
  width: 'inherit',
  borderLeft: `solid 1px ${cssVar('strongHighlightColor')}`,
  height: '100%',
  overflowY: 'scroll',
  backgroundColor: cssVar('backgroundColor'),
});

const dynamic_sidebar__nav = css({
  position: 'fixed',
  display: 'flex',
  flexDirection: 'row',
  justifyContent: 'space-between',
  padding: '1.5rem 2rem',
  width: 'inherit',
  borderBottom: `solid 1px ${cssVar('strongHighlightColor')}`,
  backgroundColor: cssVar('backgroundColor'),
  zIndex: '1',
  cursor: 'pointer',
});

const dynamic_sidebar__nav__btn = {
  fontWeight: '500',
  opacity: '0.5',
  transition: '0.3s ease',
  cursor: 'pointer',
  ':hover': {
    opacity: '1',
  },
};

// add search icon
const dynamic_sidebar__search = css({
  backgroundRepeat: 'no-repeat',
  backgroundSize: '14px 14px',
  backgroundPosition: '15px 50%',
  padding: '10px 20px',
  width: '100%',
  border: `solid 1px ${cssVar('strongHighlightColor')}`,
  borderRadius: '15px',
  backgroundColor: cssVar('backgroundColor'),
  marginTop: '1rem',
  transition: '0.3s ease',
});

const dynamic_sidebar__items = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '1rem',
  padding: '4rem 2rem',
  paddingBottom: '8rem',
  width: 'inherit',
  overflowY: 'scroll',
});
