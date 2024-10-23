import type { FC } from 'react';
import { useRef } from 'react';
import { type DocSyncEditor } from '@decipad/docsync';
import type {
  DataTabElement,
  ElementKind,
  MyEditor,
  MyNode,
  PlateComponent,
  TabElement,
  DataTabWorkspaceResultElement,
} from '@decipad/editor-types';
import {
  ELEMENT_DATA_TAB_WORKSPACE_RESULT,
  ELEMENT_INTEGRATION,
  ELEMENT_LIVE_CONNECTION,
  ELEMENT_LIVE_DATASET,
  ELEMENT_TAB,
  ELEMENT_VARIABLE_DEF,
} from '@decipad/editor-types';
import { css } from '@emotion/react';
import type { PlateEditor } from '@udecode/plate-common';
import { Plate, getPlugin, isElement } from '@udecode/plate-common';
import { ErrorBoundary } from '@sentry/react';
import { WorkspaceNumber } from './WorkspaceNumber';

export interface OutsideTabHiddenLanguageElementsProps {
  editor: DocSyncEditor;
  tabId?: string;
}

const needsRenderingLanguageElementTypes: Set<ElementKind> = new Set([
  ELEMENT_LIVE_CONNECTION,
  ELEMENT_LIVE_DATASET,
  ELEMENT_INTEGRATION,
  ELEMENT_VARIABLE_DEF,
]);

const outsideTabContainerStyles = css({ display: 'none' });

const RenderElement: FC<{ element: MyNode; editor: MyEditor }> = ({
  editor,
  element,
}) => {
  const ref = useRef(element);
  if (isElement(element)) {
    const plugin = getPlugin(editor as unknown as PlateEditor, element.type);
    if (plugin?.isElement && plugin.component) {
      const Component = plugin.component as PlateComponent;
      return (
        <Component
          key={element.id as string}
          attributes={{ 'data-slate-node': 'element', ref }}
          element={element}
        >
          {element.children.map((child) => (
            <RenderElement editor={editor} element={child} />
          ))}
        </Component>
      );
    }
  }
  return null;
};

const DataTabElements: FC<{ dataTab: DataTabElement }> = ({ dataTab }) => {
  return (
    <>
      {dataTab.children
        .filter(
          (dataTabChild): dataTabChild is DataTabWorkspaceResultElement =>
            dataTabChild.type === ELEMENT_DATA_TAB_WORKSPACE_RESULT
        )
        .map((workspaceNumber) => (
          <WorkspaceNumber
            key={workspaceNumber.id}
            workspaceNumberElement={workspaceNumber}
          />
        ))}
    </>
  );
};

const TabElements: FC<{
  tab: TabElement;
  editor: MyEditor;
}> = ({ tab, editor }) => {
  return (
    <>
      {tab.children
        .filter((child) => needsRenderingLanguageElementTypes.has(child.type))
        .map((element) => {
          return (
            <ErrorBoundary key={element.id}>
              <Plate editor={editor as unknown as PlateEditor}>
                <RenderElement editor={editor} element={element} />
              </Plate>
            </ErrorBoundary>
          );
        })}
    </>
  );
};

export const OutsideTabHiddenLanguageElements: FC<
  OutsideTabHiddenLanguageElementsProps
> = ({ editor, tabId: _tabId }) => {
  const tabId = _tabId || editor.children[1]?.id;
  if (!tabId) {
    return null;
  }

  const otherTabs = editor.children.filter((c) => c.id !== tabId);
  const dataTab = editor.children[1];

  console.log(dataTab);

  return (
    <div css={outsideTabContainerStyles}>
      <DataTabElements dataTab={dataTab} />
      {otherTabs.map(
        (tab) =>
          tab.type === ELEMENT_TAB && (
            <TabElements
              key={tab.id}
              editor={editor.getTabEditor(tabId)}
              tab={tab}
            />
          )
      )}
    </div>
  );
};

