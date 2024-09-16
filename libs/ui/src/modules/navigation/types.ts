import { ReactNode } from 'react';
import { Section, Notebook } from '../../types';

export type NavigationSidebarProps = Readonly<{
  readonly sections: Section[];
  readonly numberCatalog: ReactNode;
  readonly notebooks?: Notebook[] | null;
  readonly workspaceId?: string;
  readonly notebookId: string;
}>;
