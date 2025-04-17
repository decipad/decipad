import { PlateEditorWithSelectionHelpers } from '@decipad/interfaces';
import { TEditor } from '@udecode/plate-common';
import equal from 'fast-deep-equal/es6';
import { BaseRange } from 'slate';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type SidebarComponent =
  | { type: 'closed' }
  | { type: 'navigation-sidebar' }
  | SidebarComponentsWithoutClosed;

type FormulaHelperType = {
  type: 'formula-helper';
  editor?: PlateEditorWithSelectionHelpers<TEditor> | undefined;
  selection?: Partial<BaseRange> | undefined;
};

export type SidebarComponentsWithoutClosed =
  | { type: 'default-sidebar' }
  | { type: 'ai' }
  | { type: 'publishing' }
  | { type: 'annotations' }
  | FormulaHelperType;

export type SidebarPublishingTab = 'collaborators' | 'publishing' | 'embed';

export interface NotebookMetaDataType {
  readonly sidebarComponent: SidebarComponent;
  readonly sidebarHistory: SidebarComponent[];
  readonly toggleSidebar: (component: SidebarComponent) => void;
  readonly setSidebar: (component: SidebarComponent) => void;
  readonly pushSidebar: (component: SidebarComponent) => void;
  readonly popSidebar: () => void;

  readonly isDefaultSidebarOpen: () => boolean;
  readonly isAiOpen: () => boolean;
  readonly isSidebarClosed: () => boolean;
  readonly isAnnotationsOpen: () => boolean;
  // Should the user be able to alter their notebook?
  // Used for preventing errored notebooks from being editable.
  readonly canEdit: boolean;
  readonly setCanEdit: (state: boolean) => void;

  readonly publishingTab: SidebarPublishingTab;
  readonly setPublishingTab: (tab: SidebarPublishingTab) => void;

  readonly workspacePlan: string;
  readonly setWorkspacePlan: (workspacePlan: string) => void;

  readonly addFilterSymbol: Symbol | undefined;
  readonly addFilter: () => void;
  readonly resetAddFilterSymbol: () => void;
}

export const useNotebookMetaData = create<NotebookMetaDataType>()(
  persist(
    (set, get) => {
      return {
        sidebarTab: 'format',

        sidebarComponent: { type: 'closed' },
        sidebarHistory: [],

        isSidebarClosed() {
          const { sidebarComponent } = get();
          return sidebarComponent.type === 'closed';
        },

        toggleSidebar(sidebarComponent) {
          const { sidebarComponent: currentComponent } = get();
          if (sidebarComponent.type === currentComponent.type) {
            set(() => ({ sidebarComponent: { type: 'closed' } }));
          } else {
            set(() => ({ sidebarComponent }));
          }
        },

        setSidebar(sidebarComponent) {
          set(() => ({ sidebarComponent }));
        },

        canEdit: true,
        setCanEdit(canEdit) {
          set(() => ({ canEdit }));
        },

        workspacePlan: 'free',
        setWorkspacePlan(workspacePlan) {
          set(() => ({ workspacePlan }));
        },

        addFilterSymbol: undefined,
        resetAddFilterSymbol() {
          set(() => ({
            addFilterSymbol: undefined,
          }));
        },
        addFilter() {
          set(() => ({
            addFilterSymbol: Symbol('add-filter'),
            sidebarComponent: {
              type: 'default-sidebar',
              selectedTab: 'format',
            },
          }));
        },

        /**
         * @deprecated This method is deprecated and will be removed in a future version
         */
        isDefaultSidebarOpen() {
          const { sidebarComponent } = get();
          return sidebarComponent.type === 'default-sidebar';
        },

        /**
         * @deprecated This method is deprecated and will be removed in a future version
         */
        isAnnotationsOpen() {
          const { sidebarComponent } = get();
          return sidebarComponent.type === 'annotations';
        },

        /**
         * @deprecated This method is deprecated and will be removed in a future version
         */
        isAiOpen() {
          const { sidebarComponent } = get();
          return sidebarComponent.type === 'ai';
        },

        /**
         * @deprecated This method is deprecated and will be removed in a future version
         */
        pushSidebar(sidebarComponent) {
          set(() => {
            const { sidebarHistory, sidebarComponent: prevSidebar } = get();
            if (!equal(sidebarComponent, prevSidebar)) {
              sidebarHistory.push(prevSidebar);
            }
            return {
              sidebarHistory,
              sidebarComponent,
            };
          });
        },

        /**
         * @deprecated This method is deprecated and will be removed in a future version
         */
        popSidebar() {
          set(() => {
            const { sidebarHistory } = get();
            const sidebarComponent = sidebarHistory.pop() ?? { type: 'closed' };
            return {
              sidebarHistory,
              sidebarComponent,
            };
          });
        },

        /**
         * @deprecated This method is deprecated and will be removed in a future version
         */
        publishingTab: 'collaborators',
        /**
         * @deprecated This method is deprecated and will be removed in a future version
         */
        setPublishingTab(publishingTab) {
          set(() => ({ publishingTab }));
        },
      };
    },
    {
      name: 'notebook-ui-meta',
      version: 5,
      migrate: (state, version) => {
        const finalState = { ...(state as NotebookMetaDataType) };
        // move from string sidebar components, to {type: string, ..} components
        if (version < 3) {
          const oldState = state as NotebookMetaDataType & {
            sidebarComponent: unknown;
          };
          const extractComponentType = (obj: unknown): string | null => {
            if (typeof obj === 'string') return obj;
            if (typeof obj === 'object' && !!obj && 'type' in obj)
              return extractComponentType(obj.type);
            return null;
          };
          finalState.sidebarComponent = {
            type: (extractComponentType(oldState.sidebarComponent) ??
              'closed') as SidebarComponent['type'],
          };
          finalState.sidebarHistory = [];
        }
        // merge edit-integrations and integrations sidebar types
        if (version < 5) {
          const replaceEditIntegrations = (
            sidebarComponent: SidebarComponent
          ): SidebarComponent => {
            if (
              (finalState.sidebarComponent.type as any) ===
                'edit-integrations' ||
              (finalState.sidebarComponent.type as any) === 'integrations'
            ) {
              return {
                type: 'closed',
              };
            }
            return sidebarComponent;
          };

          finalState.sidebarComponent = replaceEditIntegrations(
            finalState.sidebarComponent
          );
          finalState.sidebarHistory = finalState.sidebarHistory.map((c) =>
            replaceEditIntegrations(c)
          );
        }

        return state as NotebookMetaDataType;
      },
      partialize(state) {
        return Object.fromEntries(
          Object.entries(state).filter(
            ([key]) =>
              ![
                'hasPublished',
                'canEdit',
                'setCanEdit',
                'isNewNotebook',
              ].includes(key)
          )
        );
      },
    }
  )
);
