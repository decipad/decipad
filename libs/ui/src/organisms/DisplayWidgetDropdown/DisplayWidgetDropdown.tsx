import { FC, ReactNode } from 'react';
import { css } from '@emotion/react';
import { formatResultPreview } from '@decipad/format';
import { IdentifiedError, IdentifiedResult } from '@decipad/computer';
import { MenuItem } from '../../atoms';
import { MenuList } from '../../molecules';
import { grey100, grey200, p16Regular, p32Medium } from '../../primitives';
import { Bolt } from '../../icons';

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
      <MenuList
        root
        open={openMenu}
        onChangeOpen={onChangeOpen}
        side="bottom"
        trigger={
          <div
            css={[
              triggerStyles,
              {
                backgroundColor: grey100.rgb,
                ':hover': {
                  backgroundColor: grey200.rgb,
                },
              },
            ]}
          >
            {lineResult?.result && (
              <span css={p32Medium}>{formatResultPreview(lineResult.result)}</span>
            )}
          </div>
        }
        dropdown
      >
        {dropdownContent.map((v) => (
          <MenuItem onSelect={() => setSelectedId(v.id)}>{v.text}</MenuItem>
        ))}
      </MenuList>
    </>
  );
};
