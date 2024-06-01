import {
  AutoCompleteMenuProps,
  AutoCompleteMenu as UIAutoCompleteMenu,
} from '@decipad/ui';
import { ComponentProps } from 'react';

export interface AutoCompletePlugin {
  mode?: AutoCompleteMenuProps['mode'];
}

export type MenuItem = Parameters<
  NonNullable<ComponentProps<typeof UIAutoCompleteMenu>['onExecuteItem']>
>[0];
