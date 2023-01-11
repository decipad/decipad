import { currencyUnits } from '@decipad/computer';
import {
  ELEMENT_STRUCTURED_IN,
  PlateComponent,
  useTEditorRef,
} from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { useComputer } from '@decipad/react-contexts';
import {
  CodeResult,
  cssVar,
  MenuItem,
  MenuList,
  StructuredInputLines,
  TriggerMenuItem,
} from '@decipad/ui';
import { findNodePath, insertText } from '@udecode/plate';
import { Caret, DollarCircle, Number } from 'libs/ui/src/icons';
import { variableNameContainerStyles } from 'libs/ui/src/organisms/CodeLineStructured/styles';
import { parseInt } from 'lodash';
import { Children, useCallback, useEffect, useRef, useState } from 'react';
import { VarResultContext } from '../CodeLine';
import { getSyntaxError } from '../CodeLine/getSyntaxError';
import { useStructuredInput } from './StucturedInputParent';

const presentableCurrencyUnits = currencyUnits.filter((f) => {
  return !!f.pretty && f.pretty.length <= 3;
});

type ExpandableColumns = 'distance' | 'currency' | null;

export const StructuredInput: PlateComponent = ({
  attributes,
  element,
  children,
}) => {
  assertElementType(element, ELEMENT_STRUCTURED_IN);

  const editor = useTEditorRef();
  const parent = useStructuredInput();

  const [width, setWidth] = useState(120);
  const [valueWidth, setValueWidth] = useState(120);

  const varRef = useRef<HTMLElement>(null);
  const valueRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (varRef.current && valueRef.current) {
      const computed = window
        .getComputedStyle(varRef.current)
        .getPropertyValue('width');

      const valueComputed = window
        .getComputedStyle(valueRef.current)
        .getPropertyValue('width');

      const number = parseInt(computed.slice(0, -2));
      const valueParseWidth = parseInt(valueComputed.slice(0, -2));
      parent.changeStyle(element.id, number);
      parent.changeValueStyle(element.id, valueParseWidth);
    }
  }, [element.id, parent]);

  useEffect(() => {
    const sub = parent.style.subscribe(setWidth);
    const sub2 = parent.valueStyle.subscribe(setValueWidth);
    return () => {
      sub.unsubscribe();
      sub2.unsubscribe();
    };
  }, [parent.style, parent.valueStyle]);

  const [open, setOpen] = useState(false);

  const computer = useComputer();

  const childrenArray = Children.toArray(children);

  const { id: lineId } = element;
  const [, lineResult] = computer.getBlockIdResult$.useWithSelector(
    (line) => [getSyntaxError(line), line] as const,
    lineId
  );

  const changeType = useCallback(
    (s: string) => {
      const path = findNodePath(editor, element);
      if (!path) return;
      insertText(editor, '', {
        at: [...path, 2],
      });
      insertText(editor, s, {
        at: [...path, 2],
      });
    },
    [editor, element]
  );

  const [currentOpen, setCurrentOpen] = useState<ExpandableColumns>(null);
  const onColumnExpand = (current: ExpandableColumns) => {
    if (current === currentOpen) {
      setCurrentOpen(null);
    } else {
      setCurrentOpen(current);
    }
  };

  return (
    <StructuredInputLines>
      <div
        {...attributes}
        id={element.id}
        css={{
          display: 'flex',
          height: 36,
        }}
      >
        <VarResultContext.Provider value={lineResult}>
          <div css={{ minWidth: width + 10, display: 'flex' }}>
            <code css={[variableNameContainerStyles]} ref={varRef}>
              {childrenArray[0]}
            </code>
          </div>
        </VarResultContext.Provider>
        <div
          css={{
            minWidth: valueWidth + 10,
            borderRight: `1px solid ${cssVar('borderColor')}`,
            borderLeft: `1px solid ${cssVar('borderColor')}`,
            padding: '4px',
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <span ref={valueRef}>{childrenArray[1]}</span>
        </div>
        <div
          css={{
            minWidth: '64px',
            padding: '6px',
            display: 'flex',
            alignItems: 'center',
            borderRight: `1px solid ${cssVar('borderColor')}`,
          }}
          contentEditable={false}
        >
          <MenuList
            root
            dropdown
            open={open}
            onChangeOpen={setOpen}
            trigger={
              <div
                css={{
                  minWidth: '100%',
                  height: '100%',
                  borderRadius: '16px',
                  display: 'flex',
                  justifyContent: 'center',
                  padding: '4px',
                  alignItems: 'center',
                }}
              >
                {element.children[2].children[0].text.length === 0 && '-'}
                {childrenArray[2]}
                <div
                  css={{
                    width: 24,
                    height: 24,
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  <Caret variant="down" />
                </div>
              </div>
            }
          >
            <MenuItem icon={<Number />} onSelect={() => changeType('')}>
              Number
            </MenuItem>
            <MenuList
              itemTrigger={
                <TriggerMenuItem icon={<DollarCircle />}>
                  <div>Currency</div>
                </TriggerMenuItem>
              }
              onChangeOpen={() => onColumnExpand('currency')}
              open={currentOpen === 'currency'}
            >
              {presentableCurrencyUnits.map((u, i) => (
                <MenuItem
                  key={i}
                  icon={<span>{u.pretty ?? u.name}</span>}
                  onSelect={() => changeType(u.pretty ?? u.name)}
                >
                  {u.baseQuantity}
                </MenuItem>
              ))}
            </MenuList>
            <MenuList
              itemTrigger={
                <TriggerMenuItem icon={<Number />}>Distance</TriggerMenuItem>
              }
              onChangeOpen={() => onColumnExpand('distance')}
              open={currentOpen === 'distance'}
            >
              <MenuItem onSelect={() => changeType('km')}>Kilometers</MenuItem>
              <MenuItem onSelect={() => changeType('m')}>Meters</MenuItem>
              <MenuItem onSelect={() => changeType('cm')}>Centimeters</MenuItem>
              <MenuItem onSelect={() => changeType('miles')}>Miles</MenuItem>
              <MenuItem onSelect={() => changeType('yards')}>Yards</MenuItem>
              <MenuItem onSelect={() => changeType('inches')}>Inches</MenuItem>
            </MenuList>
          </MenuList>
        </div>
        <div
          css={{
            width: '100%',
            display: 'flex',
            justifyContent: 'end',
            marginRight: '16px',
          }}
          contentEditable={false}
        >
          <div
            css={{
              minWidth: '32px',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            {lineResult?.result &&
              lineResult.result.type.kind !== 'type-error' && (
                <CodeResult variant="inline" {...lineResult.result} />
              )}
          </div>
        </div>
      </div>
    </StructuredInputLines>
  );
};
