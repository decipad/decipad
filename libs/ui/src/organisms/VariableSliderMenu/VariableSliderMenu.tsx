import { ComponentProps, ReactNode } from 'react';
import { noop } from '@decipad/utils';
import { isEnabled } from '@decipad/feature-flags';
import { Code } from '../../icons';
import { MenuItem, MenuSeparator } from '../../atoms';
import { InputMenuItem, MenuList } from '../../molecules';

interface VariableSliderMenuProps {
  readonly onChangeMax?: ComponentProps<typeof InputMenuItem>['onChange'];
  readonly onChangeMin?: () => void;
  readonly onChangeStep?: () => void;
  readonly onConvert?: () => void;
  readonly onCopy?: () => void;
  readonly onDelete?: () => void;
  readonly trigger: ReactNode;
}

export const VariableSliderMenu: React.FC<VariableSliderMenuProps> = ({
  onChangeMax,
  onChangeMin,
  onChangeStep,
  onConvert = noop,
  onCopy = noop,
  onDelete = noop,
  trigger,
}) => (
  <MenuList root dropdown trigger={trigger}>
    <InputMenuItem label="Maximum value" onChange={onChangeMax} type="number" />
    <InputMenuItem label="Minimim value" onChange={onChangeMin} type="number" />
    <InputMenuItem label="Step" onChange={onChangeStep} type="number" />
    <MenuSeparator />
    <MenuItem icon={<Code />} onSelect={onConvert}>
      <div css={{ minWidth: '165px' }}>Turn into code</div>
    </MenuItem>
    <MenuSeparator />
    {isEnabled('INPUT_COPY') && <MenuItem onSelect={onCopy}>Copy</MenuItem>}
    <MenuItem onSelect={onDelete}>Delete</MenuItem>
  </MenuList>
);
