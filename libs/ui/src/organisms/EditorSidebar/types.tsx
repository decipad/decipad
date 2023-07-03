import { ReactNode } from 'react';
import { NumberCatalogItemType } from '../NumberCatalog/NumberCatalog';

export interface EditorSidebarProps {
  readonly items: NumberCatalogItemType[];
  readonly children: ReactNode;
  readonly search: string;
  readonly setSearch: any;
}

export type SelectedTab = 'variable' | 'block';
