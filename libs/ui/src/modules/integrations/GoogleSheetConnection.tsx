import styled from '@emotion/styled';
import { FC, ReactNode, useEffect, useRef, useState } from 'react';
import { cssVar, p13Bold } from '../../primitives';
import { MenuItem, MenuList } from '../../shared';
import { CaretDown, CaretUp } from '../../icons';

type FCWithChild = FC<{ children: ReactNode }>;
type BasicSelector = { id: string | number; name: string };

interface UISelectConnectionProps<T extends BasicSelector> {
  name: string | undefined;
  extraOption?: { callback: () => void; label: string };

  selections: Array<T>;
  onSelect: (source: T) => void;
}

export const UISelector = <T extends BasicSelector>({
  name,
  selections,

  extraOption,
  onSelect,
}: UISelectConnectionProps<T>): ReturnType<FC> => {
  const [open, setOpen] = useState(false);

  // TODO:
  //
  // Extract this into seperate util function

  const sizeRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState<number>(640);

  useEffect(() => {
    if (sizeRef.current == null) {
      return;
    }

    const obs = new ResizeObserver((entries) => {
      if (entries.length !== 1) {
        return;
      }

      setWidth(entries[0].contentRect.width);
    });

    obs.observe(sizeRef.current);

    return () => {
      obs.disconnect();
    };
  });

  return (
    <MenuList
      root
      dropdown
      open={open}
      onChangeOpen={setOpen}
      sideOffset={6}
      trigger={
        <Styles.Trigger ref={sizeRef}>
          {name ?? 'Select Google Connection'}
          {open ? <CaretUp /> : <CaretDown />}
        </Styles.Trigger>
      }
    >
      {extraOption && (
        <MenuItem
          key="add-new"
          style={{ minWidth: width }}
          onSelect={extraOption.callback}
        >
          {extraOption.label}
        </MenuItem>
      )}
      {selections.map((c) => (
        <MenuItem
          style={{ minWidth: width }}
          key={c.id}
          onSelect={() => onSelect(c)}
        >
          {c.name}
        </MenuItem>
      ))}
    </MenuList>
  );
};

export const UIGoogleSheetConnection: FCWithChild = ({ children }) => (
  <Styles.Main>
    <p css={p13Bold}>Connect a Google Sheet to your notebook</p>
    {children}
  </Styles.Main>
);

const Styles = {
  Main: styled.div({
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  }),
  Trigger: styled.div({
    cursor: 'pointer',
    width: '100%',
    display: 'flex',
    justifyContent: 'space-between',
    borderRadius: '6px',
    height: '32px',
    border: `1px solid ${cssVar('borderSubdued')}`,
    padding: '6px',
    svg: { width: '16px', height: '16px' },
  }),
};
