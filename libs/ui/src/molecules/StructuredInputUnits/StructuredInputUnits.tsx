import { AST, currencyUnits, UnitOfMeasure } from '@decipad/language';
import { simpleValueUnitToString } from '@decipad/computer';
import { FC, useCallback, useState } from 'react';
import { MenuItem, TriggerMenuItem } from '../../atoms';
import {
  Caret,
  DollarCircle,
  Number,
  Percentage,
  Ruler,
  Scale,
  Timer,
} from '../../icons';
import { MenuList } from '../MenuList/MenuList';
import { ASTUnitMenuItem } from '../ASTUnitMenuItem/ASTUnitMenuItem';

export interface StructuredInputUnitsProps {
  readonly unit: AST.Expression | '%' | undefined;
  readonly onChangeUnit: (unit?: AST.Expression | '%' | undefined) => void;
}

type ExpandableColumns = 'distance' | 'currency' | 'weight' | 'time' | null;

const presentableCurrencyUnits = currencyUnits.filter((f) => {
  return !!f.pretty && f.pretty.length <= 3;
});

const u = (unit: string | UnitOfMeasure): AST.Expression | '%' | undefined => {
  if (unit === '') {
    return undefined;
  }
  if (unit === '%') {
    return '%';
  }
  if (typeof unit === 'string') {
    return { type: 'ref', args: [unit] };
  }
  return { type: 'ref', args: [unit.pretty || unit.name] };
};

export const StructuredInputUnits: FC<StructuredInputUnitsProps> = ({
  unit,
  onChangeUnit,
}) => {
  // No sub menu can be open at the same time
  const [open, setOpen] = useState(false);

  const [currentOpen, setCurrentOpen] = useState<ExpandableColumns>(null);
  const onColumnExpand = useCallback(
    (current: ExpandableColumns) => {
      setCurrentOpen(current === currentOpen ? null : current);
    },
    [currentOpen]
  );

  return (
    <div
      css={{
        minWidth: '36px',
        display: 'flex',
        alignItems: 'center',
        cursor: 'pointer',
      }}
    >
      <MenuList
        root
        dropdown
        open={open}
        onChangeOpen={setOpen}
        trigger={
          <div
            css={{
              width: '100%',
              borderRadius: '16px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            {unit ? (
              typeof unit === 'string' ? (
                unit
              ) : (
                simpleValueUnitToString(unit)
              )
            ) : (
              <div
                css={{
                  width: 18,
                  display: 'grid',
                  alignItems: 'center',
                }}
              >
                <Number />
              </div>
            )}
            <button
              css={{
                width: 18,
                display: 'grid',
              }}
            >
              <Caret variant="down" />
            </button>
          </div>
        }
      >
        <MenuItem icon={<Number />} onSelect={() => onChangeUnit(undefined)}>
          Number
        </MenuItem>
        <MenuItem icon={<Percentage />} onSelect={() => onChangeUnit('%')}>
          Percentage
        </MenuItem>
        <MenuList
          itemTrigger={
            <TriggerMenuItem icon={<DollarCircle />}>
              <div css={{ minWidth: '132px' }}>Currency</div>
            </TriggerMenuItem>
          }
          onChangeOpen={() => onColumnExpand('currency')}
          open={currentOpen === 'currency'}
        >
          {presentableCurrencyUnits.map((unitOfMeasure, i) => (
            <MenuItem
              key={i}
              icon={<span>{unitOfMeasure.pretty ?? unitOfMeasure.name}</span>}
              onSelect={() => onChangeUnit(u(unitOfMeasure))}
            >
              {unitOfMeasure.baseQuantity}
            </MenuItem>
          ))}
        </MenuList>
        <MenuList
          itemTrigger={
            <TriggerMenuItem icon={<Ruler />}>Distance</TriggerMenuItem>
          }
          onChangeOpen={() => onColumnExpand('distance')}
          open={currentOpen === 'distance'}
        >
          <MenuItem onSelect={() => onChangeUnit(u('km'))}>Kilometers</MenuItem>
          <MenuItem onSelect={() => onChangeUnit(u('m'))}>Meters</MenuItem>
          <MenuItem onSelect={() => onChangeUnit(u('cm'))}>
            Centimeters
          </MenuItem>
          <MenuItem onSelect={() => onChangeUnit(u('miles'))}>Miles</MenuItem>
          <MenuItem onSelect={() => onChangeUnit(u('yards'))}>Yards</MenuItem>
          <MenuItem onSelect={() => onChangeUnit(u('inches'))}>Inches</MenuItem>
        </MenuList>
        <MenuList
          itemTrigger={
            <TriggerMenuItem icon={<Scale />}>Weight</TriggerMenuItem>
          }
          onChangeOpen={() => onColumnExpand('weight')}
          open={currentOpen === 'weight'}
        >
          <MenuItem onSelect={() => onChangeUnit(u('g'))}>Grams</MenuItem>
          <MenuItem onSelect={() => onChangeUnit(u('kg'))}>Kilograms</MenuItem>
          <MenuItem onSelect={() => onChangeUnit(u('ounces'))}>Ounces</MenuItem>
          <MenuItem onSelect={() => onChangeUnit(u('pounds'))}>Pounds</MenuItem>
          <MenuItem onSelect={() => onChangeUnit(u('ton'))}>Ton</MenuItem>
        </MenuList>
        <MenuList
          itemTrigger={<TriggerMenuItem icon={<Timer />}>Time</TriggerMenuItem>}
          onChangeOpen={() => onColumnExpand('time')}
          open={currentOpen === 'time'}
        >
          <MenuItem onSelect={() => onChangeUnit(u('seconds'))}>
            Seconds
          </MenuItem>
          <MenuItem onSelect={() => onChangeUnit(u('minutes'))}>
            Minutes
          </MenuItem>
          <MenuItem onSelect={() => onChangeUnit(u('hours'))}>Hours</MenuItem>
          <MenuItem onSelect={() => onChangeUnit(u('days'))}>Days</MenuItem>
          <MenuItem onSelect={() => onChangeUnit(u('weeks'))}>Weeks</MenuItem>
          <MenuItem onSelect={() => onChangeUnit(u('months'))}>Months</MenuItem>
          <MenuItem onSelect={() => onChangeUnit(u('years'))}>Years</MenuItem>
        </MenuList>
        <ASTUnitMenuItem placeholder="create custom" onSelect={onChangeUnit} />
      </MenuList>
    </div>
  );
};
