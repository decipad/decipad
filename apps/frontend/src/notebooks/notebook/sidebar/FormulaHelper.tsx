import { ReactNode, type FC } from 'react';
import type { SidebarComponentProps } from './types';
import { getBuiltinsForAutocomplete } from '@decipad/remote-computer';
import type { AutocompleteName } from '@decipad/language-interfaces';
import groupBy from 'lodash/groupBy';
import {
  Calendar,
  Table,
  List,
  Dollar,
  Number,
  Check,
  All,
  MagnifyingGlass,
} from 'libs/ui/src/icons';
import styled from '@emotion/styled';
import {
  Button,
  cssVar,
  InputField,
  p13Regular,
  p14Medium,
  scrollbars,
} from '@decipad/ui';
import { useNotebookMetaData } from '@decipad/react-contexts';
import { css } from '@emotion/react';

const builtInIdentifiers = groupBy(
  getBuiltinsForAutocomplete(),
  'formulaGroup'
);

const iconMap: {
  [K in NonNullable<AutocompleteName['formulaGroup']>]: ReactNode;
} = {
  Algebra: <Number />,
  Columns: <List />,
  Conditions: <Check />,
  Correctness: <Check />,
  Dates: <Calendar />,
  Finance: <Dollar />,
  Logical: <Check />,
  Numbers: <Number />,
  Ranges: <Number />,
  'Tables or Columns': <Table />,
  Tables: <Table />,
  Trigonometric: <Number />,
  Units: <All />,
};

const IdentifierEntry = styled.li({
  height: '32px',
  display: 'flex',

  '& > button': {
    display: 'flex',
    textAlign: 'left',
    justifyContent: 'start',
    color: cssVar('textDefault'),
    gap: '8px',
  },
});

const IdentifierGroup = styled.div({
  height: '32px',
  color: cssVar('textDisabled'),
  display: 'flex',
  alignItems: 'end',
  padding: '8px',
  paddingBottom: '4px',
});
const IdentifierSearch = styled.div(p13Regular, {
  display: 'flex',
  alignItems: 'center',
  minWidth: '24ch',
  gap: '4px',

  border: `1px solid ${cssVar('borderDefault')}`,
  borderRadius: '8px',
  background: cssVar('backgroundMain'),

  padding: '6px',
  paddingRight: '12px',

  '& > svg': {
    width: '20px',
    height: '20px',
    color: cssVar('textDisabled'),
  },

  input: {
    marginTop: '1px',
    height: '18px',
    lineHeight: '18px',
  },
});

const IdentifierWrapper = styled.div(p14Medium, {
  display: 'flex',
  flexDirection: 'column',

  padding: '16px',

  background: cssVar('backgroundMain'),
  borderRadius: '16px',
  overflow: 'hidden',

  '& > ul': css(
    {
      marginRight: '-8px',
      overflowY: 'auto',
      '& > li': {
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        // alignItems: 'center',

        svg: {
          height: '16px',
          width: '16px',
        },
      },
    },
    scrollbars.noTrackScrollbarStyles
  ),
});

const FormulaHelper: FC<SidebarComponentProps> = (props) => {
  const sidebar = useNotebookMetaData((s) => s.sidebarComponent);
  if (
    typeof sidebar === 'string' ||
    sidebar.type !== 'formula-helper' ||
    !sidebar.editor
  ) {
    return <></>;
  }
  const { editor } = sidebar;
  return (
    <IdentifierWrapper>
      <IdentifierSearch>
        <MagnifyingGlass />
        <InputField
          type="search"
          placeholder="Search"
          size="small"
          // value={search}
          // onChange={setSearch}
        />
      </IdentifierSearch>
      <ul>
        {Object.entries(builtInIdentifiers).map(([group, idents]) => {
          return (
            <li key={`group-${group}`}>
              <IdentifierGroup>{group}</IdentifierGroup>
              <ul>
                {idents.map((ident) => {
                  return (
                    <IdentifierEntry key={`ident-${ident.name}`}>
                      <Button
                        type="minimal"
                        size="extraExtraSlim"
                        onClick={() => {
                          const selection = editor.lastRealSelection;
                          if (!selection) return;
                          if (
                            selection.anchor.path[0] !== 0 ||
                            selection.focus.path[0] !== 0
                          )
                            // This really shouldn't be possible
                            return;

                          // since there should only be two nodes at this level, if we aren't on the 2nd node,
                          // we must be too far back - so we clip to the earliest valid position
                          if (selection.anchor.path[1] !== 1) {
                            selection.anchor = {
                              path: [0, 1, 0],
                              offset: 0,
                            };
                          }
                          if (selection.focus.path[1] !== 1) {
                            selection.focus = {
                              path: [0, 1, 0],
                              offset: 0,
                            };
                          }

                          editor.insertOrWrapFunction(ident.name, {
                            at: selection,
                          });
                        }}
                      >
                        {ident.formulaGroup && iconMap[ident.formulaGroup]}
                        {ident.name}()
                      </Button>
                    </IdentifierEntry>
                  );
                })}
              </ul>
            </li>
          );
        })}
      </ul>
    </IdentifierWrapper>
  );
};

export default FormulaHelper;
