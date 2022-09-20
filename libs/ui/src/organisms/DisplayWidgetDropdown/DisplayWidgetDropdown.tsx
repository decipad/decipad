import { FC, ReactNode, useEffect } from 'react';
import { css } from '@emotion/react';
import { useFocused, useSelected } from 'slate-react';
import { formatResultPreview } from '@decipad/format';
import { IdentifiedError, IdentifiedResult } from '@decipad/computer';
import { grey100, grey200, p16Regular, p32Medium } from '../../primitives';
import { Bolt } from '../../icons';
import {
  AutoCompleteMenu,
  Identifier,
} from '../AutoCompleteMenu/AutoCompleteMenu';

const triggerStyles = css({
  width: '100%',
  borderRadius: 8,
  padding: 8,
  fontSize: 24,
  minHeight: 44,
  height: '100%',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  transition: 'all 0.2s ease-in-out',
  backgroundColor: grey100.rgb,
  ':hover': {
    backgroundColor: grey200.rgb,
  },
});

interface DropdownWidgetOptions {
  type: 'var' | 'calc';
  id: string;
  text: string;
}

interface DisplayWidgetDropdownProps {
  readonly dropdownContent: Array<DropdownWidgetOptions>;
  readonly openMenu: boolean;
  readonly onChangeOpen: (arg0: boolean) => void;
  readonly selectedId: string;
  readonly setSelectedId: (arg0: string) => void;
  readonly lineResult: IdentifiedResult | IdentifiedError | null;
  readonly result: string | null;
  readonly readOnly: boolean;
  readonly children: ReactNode;
}

export const DisplayWidgetDropdown: FC<DisplayWidgetDropdownProps> = ({
  dropdownContent,
  openMenu,
  onChangeOpen,
  setSelectedId,
  lineResult,
  result,
  readOnly,
  children,
}) => {
  const selected = useSelected();
  const focused = useFocused();

  // Avoids flickers, if the user clicked away when menu is open,
  // the state still thinks it is open, so if the user clicked again,
  // the menu would open and instanly close.
  useEffect(() => {
    if (!(selected && focused)) {
      onChangeOpen(false);
    }
  }, [selected, focused, onChangeOpen]);

  const showMenu = openMenu && selected && focused;

  if (readOnly) {
    return <div css={triggerStyles}>{children}</div>;
  }

  return (
    <>
      <div
        css={{
          display: 'flex',
          alignItems: 'center',
          gap: 4,
          position: 'relative',
        }}
      >
        <div css={{ height: 20, width: 20 }}>
          <Bolt />
        </div>
        <span css={p16Regular}>
          {result ? `Result: ${result}` : 'Select an option'}
        </span>
      </div>
      {children}
      <div css={triggerStyles} onClick={() => onChangeOpen(!openMenu)}>
        {lineResult?.result && (
          <span css={p32Medium}>{formatResultPreview(lineResult.result)}</span>
        )}
      </div>
      {showMenu && (
        <AutoCompleteMenu
          top={false}
          identifiers={dropdownContent.map<Identifier>((item) => ({
            kind: 'variable',
            identifier: item.text,
            type: item.id,
          }))}
          onExecuteItem={(i) => {
            setSelectedId(i.type);
            onChangeOpen(false);
          }}
        />
      )}
    </>
  );
};
