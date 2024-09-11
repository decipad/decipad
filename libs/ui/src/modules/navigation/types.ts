import { ReactNode } from 'react';
import { Section, Notebook } from '../../types';

export type NavigationSidebarProps = Readonly<{
  readonly sections: Section[];
  readonly folderName: string;
  readonly numberCatalog: ReactNode;
  readonly notebooks?: Notebook[] | null;
}>;
