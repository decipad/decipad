import { MyElement, useTEditorRef } from '@decipad/editor-types';
import { onDragStartSmartRef } from '@decipad/editor-utils';
import {
  EditorChangeContext,
  useComputer,
  useEditorChange,
} from '@decipad/react-contexts';
import {
  InlineMenuGroup,
  InlineMenuItem,
  NumberCatalog as UINumberCatalog,
} from '@decipad/ui';
import {
  ComponentProps,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import './DynamicSidebar.scss';

import { dequal } from 'dequal';
import {
  combineLatestWith,
  concat,
  debounceTime,
  distinctUntilChanged,
  filter,
  map,
  of,
} from 'rxjs';

import { css } from '@emotion/react';
import { grey200 } from '@decipad/ui';

import { useOnDragEnd } from '../utils/useDnd';
import { selectCatalogNames } from '../NumberCatalog/selectCatalogNames';
import { catalogItems } from '../NumberCatalog/catalogItems';
import { toVar } from '../NumberCatalog/toVar';

import Modelling from './Modelling/Modelling';

import { groups } from 'libs/ui/src/templates/SlashCommandsMenu/SlashCommandsMenu';
import { getNode, isElement } from '@udecode/plate';
import { execute } from '../utils/slashCommands';
import Style from './Style/Style';

const debounceEditorChangesMs: number = 1_000;

export const DynamicSidebar = () => {
  const [view, setView] = useState<
    'Insert' | 'Modelling' | 'Style' | 'Settings'
  >('Insert');
  const [block, setBlock] = useState<MyElement | undefined>();
  const [search, setSearch] = useState<string>('');

  const editor = useTEditorRef();
  const onDragStart = useMemo(() => onDragStartSmartRef(editor), [editor]);
  const onDragEnd = useOnDragEnd();

  const computer = useComputer();

  const [items, setItems] = useState<
    ComponentProps<typeof UINumberCatalog>['items']
  >([]);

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
      const node = getNode(editor, firstBlockPath);
      if (node && isElement(node)) {
        return node;
      }
    }
    return undefined;
  });

  const lastElem: [number] | undefined = [editor.children.length - 1];

  // useEffect(() => {
  //   if ((block?.type === 'p' || block?.type === 'h2', block?.type === 'h3')) {
  //     setView('Style');
  //   }
  // }, [block]);

  const filteredItems = useMemo(() => {
    const insertOptions = groups();
    if (!search) {
      return insertOptions;
    }

    return insertOptions.map((groups) => {
      return {
        ...groups,
        items: groups.items.filter((item) =>
          item.title.toLowerCase().includes(search.toLowerCase())
        ),
      };
    });
  }, [search]);

  return (
    <div css={dynamic_sidebar}>
      <div css={dynamic_sidebar__content}>
        <div css={dynamic_sidebar__nav}>
          <button
            className={`text-sm font-medium ${
              view === 'Insert' ? 'opacity-100' : 'opacity-50'
            } hover:opacity-100 transition cursor-pointer`}
            css={dynamic_sidebar__nav__btn}
            onClick={() => {
              setView('Insert');
              setSearch('');
            }}
          >
            Insert
          </button>
          <button
            className={`text-sm font-medium ${
              view === 'Modelling' ? 'opacity-100' : 'opacity-50'
            } hover:opacity-100 transition cursor-pointer`}
            css={dynamic_sidebar__nav__btn}
            onClick={() => {
              setView('Modelling');
              setSearch('');
            }}
          >
            Modelling
          </button>
          <button
            className={`text-sm font-medium ${
              view === 'Style' ? 'opacity-100' : 'opacity-50'
            } hover:opacity-100 transition cursor-pointer`}
            css={dynamic_sidebar__nav__btn}
            onClick={() => {
              setView('Style');
              setSearch('');
            }}
          >
            Style
          </button>
          <button
            className={`text-sm font-medium ${
              view === 'Settings' ? 'opacity-100' : 'opacity-50'
            } hover:opacity-100 transition cursor-pointer`}
            css={dynamic_sidebar__nav__btn}
            onClick={() => {
              setView('Settings');
              setSearch('');
            }}
          >
            Settings
          </button>
        </div>

        <div css={dynamic_sidebar__items}>
          <input
            type="text"
            style={{
              backgroundImage: `url(${'searchIcon'})`,
            }}
            css={dynamic_sidebar__search}
            placeholder="Search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {view === 'Modelling' && (
            <Modelling
              items={items}
              onDragStart={onDragStart}
              onDragEnd={onDragEnd}
            />
          )}
          {view === 'Style' && <Style block={block} />}
          {view === 'Insert' && (
            <div className="fade-up">
              {filteredItems.map(
                ({ ...group }, i) =>
                  group.items.length >= 1 && (
                    <InlineMenuGroup key={i} {...group}>
                      {group.items.map(({ ...item }) => (
                        <InlineMenuItem
                          {...item}
                          data-testid={`menu-item-${item.command}`}
                          key={item.command}
                          focused={false}
                          onExecute={() => {
                            lastElem &&
                              execute({
                                editor,
                                path: lastElem,
                                command: item.command,
                                getAvailableIdentifier:
                                  computer.getAvailableIdentifier.bind(
                                    computer
                                  ),
                              });
                          }}
                        />
                      ))}
                    </InlineMenuGroup>
                  )
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const dynamic_sidebar = css({
  position: 'relative',
  width: '400px',
  minWidth: ' 400px',
  zIndex: '1',
});

const dynamic_sidebar__content = css({
  position: 'fixed',
  width: 'inherit',
  borderLeft: `solid 1px ${grey200.rgb}`,
  height: '100%',
  overflowY: 'scroll',
});

const dynamic_sidebar__nav = css({
  position: 'fixed',
  display: 'flex',
  flexDirection: 'row',
  justifyContent: 'space-between',
  padding: '1.5rem 2rem',
  width: 'inherit',
  borderBottom: `solid 1px ${grey200.rgb}`,
  backgroundColor: '#fff',
  zIndex: '1',
  cursor: 'pointer',
});

const dynamic_sidebar__nav__btn = css({
  fontWeight: '500',
  opacity: '0.5',
  transition: '0.3s ease',
  cursor: 'pointer',
  ':hover': {
    opacity: '1',
  },
});

const dynamic_sidebar__search = css({
  backgroundRepeat: 'no-repeat',
  backgroundSize: '14px 14px',
  backgroundPosition: '15px 50%',
  padding: '10px 20px',
  width: '100%',
  color: 'var(--color-black)',
  border: `solid 1px ${grey200.rgb}`,
  borderRadius: '15px',
  marginTop: '1rem',
  transition: '0.3s ease',
});

const dynamic_sidebar__items = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '1rem',
  padding: '4rem 2rem',
  width: 'inherit',
  height: '100%',
  overflowY: 'scroll',
  backgroundColor: 'var(--color-light)',
  zIndex: '1',
});
