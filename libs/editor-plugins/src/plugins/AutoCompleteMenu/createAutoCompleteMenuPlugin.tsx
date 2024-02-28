import { AutoCompleteMenuProps } from '@decipad/ui';
import { createPluginFactory } from '@udecode/plate-common';
import { DECORATE_AUTO_COMPLETE_MENU } from '../../constants';
import { AutoCompleteMenu } from './AutoCompleteMenu';

export interface AutoCompletePlugin {
  filterItems?: AutoCompleteMenuProps['filterItems'];
}

export const createAutoCompleteMenuPlugin =
  createPluginFactory<AutoCompletePlugin>({
    key: DECORATE_AUTO_COMPLETE_MENU,
    isLeaf: true,
    component: AutoCompleteMenu,
  });
