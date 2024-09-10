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
  CaretDown,
  CaretUp,
} from 'libs/ui/src/icons';
import styled from '@emotion/styled';
import {
  Button,
  cssVar,
  InputField,
  p13Regular,
  p14Bold,
  p14Medium,
  p14Regular,
  scrollbars,
} from '@decipad/ui';
import * as btnStyles from '@decipad/ui/src/shared/atoms/Button/Button';
import { useNotebookMetaData } from '@decipad/react-contexts';
import { css } from '@emotion/react';
import * as Collapsible from '@radix-ui/react-collapsible';
import {
  forwardRef,
  HTMLProps,
  ReactNode,
  useCallback,
  useMemo,
  useState,
  type FC,
} from 'react';

const builtInIdentifiers = groupBy(
  getBuiltinsForAutocomplete().filter((v) => !!v.explanation),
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
  minHeight: '32px',
  display: 'flex',
  flexDirection: 'column',

  '& > button': {
    height: '32px',
    display: 'flex',
    textAlign: 'left',
    justifyContent: 'start',
    color: cssVar('textDefault'),
    gap: '8px',
    '& > span:nth-last-of-type(2)': {
      flexGrow: 1,
    },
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

const IdentifierDescriptionWrapper = styled.section(p14Regular, {
  padding: '1em 16px',
  paddingTop: '0',
  // marginTop: "-4px",
  h1: {
    ...p14Bold,
  },
  h2: {
    // ...p14Medium,
    marginBottom: '0.5em',
  },
  p: {
    ...p14Regular,
    color: cssVar('textDisabled'),
    span: {
      paddingLeft: '8px',
    },
  },
  button: {
    marginTop: '0.5em',
  },
});

const FormulaHelper: FC<SidebarComponentProps> = (props) => {
  const sidebar = useNotebookMetaData((s) => s.sidebarComponent);

  const [search, setSearch] = useState('');

  const filteredIdents = useMemo(() => {
    return Object.entries(builtInIdentifiers).map(
      ([group, idents]) =>
        [
          group,
          idents.filter(
            (ident) =>
              ident.name
                .toLocaleLowerCase()
                .indexOf(search.toLocaleLowerCase()) != -1
          ),
        ] satisfies [string, AutocompleteName[]]
    );
  }, [search]);

  const insertOrWrapSelected = useCallback(
    (ident: AutocompleteName) => {
      if (sidebar.type !== 'formula-helper' || !sidebar.editor) return;
      const { editor } = sidebar;
      const selection = editor.lastRealSelection;
      if (!selection) return;
      if (selection.anchor.path[0] !== 0 || selection.focus.path[0] !== 0)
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
    },
    [sidebar]
  );

  if (
    typeof sidebar === 'string' ||
    sidebar.type !== 'formula-helper' ||
    !sidebar.editor
  ) {
    return <></>;
  }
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
        {filteredIdents.map(([group, idents]) => {
          if (idents.length == 0) return <></>;
          return (
            <li key={`group-${group}`}>
              <IdentifierGroup>{group}</IdentifierGroup>
              <ul>
                {idents.map((ident) => {
                  return (
                    <FormulaItem
                      ident={ident}
                      onInsert={insertOrWrapSelected}
                    />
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

type FormulaItemProps = {
  ident: AutocompleteName;
  onInsert?: (ident: AutocompleteName) => void;
};
const FormulaItem: FC<FormulaItemProps> = (props) => {
  const [open, setOpen] = useState(false);
  return (
    <Collapsible.Root asChild open={open} onOpenChange={setOpen}>
      <IdentifierEntry key={`ident-${props.ident.name}`}>
        <Collapsible.Trigger asChild>
          <FormulaButton>
            {props.ident.formulaGroup && iconMap[props.ident.formulaGroup]}
            <span>{props.ident.name}()</span>
            <span>{open ? <CaretUp /> : <CaretDown />}</span>
          </FormulaButton>
        </Collapsible.Trigger>
        <Collapsible.Content asChild>
          <IdentifierDescriptionWrapper>
            <h1>{props.ident.explanation}</h1>
            <h2>{props.ident.syntax}</h2>

            {props.ident.example && (
              <p>
                e.g: <br /> <span>{props.ident.example}</span>
              </p>
            )}
            <Button
              size="extraSlim"
              onClick={() => props.onInsert && props.onInsert(props.ident)}
            >
              Insert
            </Button>
          </IdentifierDescriptionWrapper>
        </Collapsible.Content>
      </IdentifierEntry>
    </Collapsible.Root>
  );
};

const FormulaButton = forwardRef<
  HTMLButtonElement,
  HTMLProps<HTMLButtonElement>
>((props, ref) => {
  return (
    <button
      {...(props as any)}
      ref={ref}
      css={css([
        btnStyles.styles,
        btnStyles.typeStyles.minimal[props.disabled ? 'disabled' : 'enabled'],
        btnStyles.sizeStyles.extraExtraSlim,
        props.disabled ? btnStyles.disabledStyles : btnStyles.enabledStyles,
      ])}
    />
  );
});

export default FormulaHelper;
