import { ComponentProps, ReactNode } from 'react';
import { noop } from '@decipad/utils';
import { isEnabled } from '@decipad/feature-flags';
import { Code } from '../../icons';
import { MenuItem, MenuSeparator } from '../../atoms';
import { InputMenuItem, MenuList } from '../../molecules';

type VariableEditorMenuProps = {
  readonly onConvert?: () => void;
  readonly onCopy?: () => void;
  readonly onDelete?: () => void;
  readonly trigger: ReactNode;
} & (
  | {
      // By marking this variant as optional, when not provided it will be assumed as the default.
      readonly variant?: 'expression';
      readonly onChangeMax?: never;
      readonly onChangeMin?: never;
      readonly onChangeStep?: never;
      readonly max?: never;
      readonly min?: never;
      readonly step?: never;
    }
  | {
      readonly variant: 'slider';
      readonly onChangeMax?: ComponentProps<typeof InputMenuItem>['onChange'];
      readonly onChangeMin?: ComponentProps<typeof InputMenuItem>['onChange'];
      readonly onChangeStep?: ComponentProps<typeof InputMenuItem>['onChange'];
      readonly max?: string;
      readonly min?: string;
      readonly step?: string;
    }
);

export const VariableEditorMenu: React.FC<VariableEditorMenuProps> = ({
  onChangeMax,
  onChangeMin,
  onChangeStep,
  onConvert = noop,
  onCopy = noop,
  onDelete = noop,
  max,
  min,
  step,
  trigger,
  variant = 'expression',
}) => (
  <MenuList root dropdown trigger={trigger}>
    {variant === 'slider' && [
      <InputMenuItem
        key="max"
        label="Maximum value"
        onChange={onChangeMax}
        type="number"
        value={max}
      />,
      <InputMenuItem
        key="min"
        label="Minimim value"
        onChange={onChangeMin}
        type="number"
        value={min}
      />,
      <InputMenuItem
        key="step"
        label="Step"
        onChange={onChangeStep}
        type="number"
        value={step}
      />,
      <MenuSeparator key="sep" />,
    ]}
    <MenuItem icon={<Code />} onSelect={onConvert}>
      <div css={{ minWidth: '165px' }}>Turn into code</div>
    </MenuItem>
    <MenuSeparator />
    {isEnabled('INPUT_COPY') && <MenuItem onSelect={onCopy}>Copy</MenuItem>}
    <MenuItem onSelect={onDelete}>Delete</MenuItem>
  </MenuList>
);
