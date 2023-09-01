import { persist } from 'zustand/middleware';
import { create } from 'zustand';

export interface NotebookMetaActionsType {
  readonly onDeleteNotebook: (notebookId: string, showToast?: true) => void;
  readonly onUnarchiveNotebook: (notebookId: string, showToast?: true) => void;

  readonly onDownloadNotebook: (notebookId: string) => void;
  readonly onDownloadNotebookHistory: (notebookId: string) => void;

  readonly onMoveToSection: (notebookId: string, sectionId: string) => void;
  readonly onMoveToWorkspace: (notebookId: string, workspaceId: string) => void;

  readonly onChangeStatus: (notebookId: string, status: string) => void;

  readonly onDuplicateNotebook: (
    notebookId: string,
    navigateToNotebook?: true
  ) => Promise<boolean>;
}

export type SelectedTab = 'variable' | 'block';

export interface NotebookMetaDataType {
  readonly sidebarOpen: boolean;
  readonly toggleSidebar: () => void;
  readonly sidebarTab: SelectedTab;
  readonly setSidebarTab: (tab: SelectedTab) => void;
}

export const useNotebookMetaData = create<NotebookMetaDataType>()(
  persist(
    (set) => {
      return {
        sidebarOpen: false,
        toggleSidebar() {
          set(({ sidebarOpen }) => ({ sidebarOpen: !sidebarOpen }));
        },

        sidebarTab: 'block',
        setSidebarTab(sidebarTab) {
          set(() => ({ sidebarTab }));
        },
      };
    },
    {
      name: 'notebook-ui-meta',
    }
  )
);
