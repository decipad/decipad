import { FC, useRef } from 'react';
import { type DocSyncEditor } from '@decipad/docsync';
import {
  ELEMENT_DATA_VIEW,
  ELEMENT_DROPDOWN,
  ELEMENT_INTEGRATION,
  ELEMENT_LIVE_CONNECTION,
  ELEMENT_LIVE_DATASET,
  ELEMENT_TAB,
  ElementKind,
  MyEditor,
  PlateComponent,
  TabElement,
} from '@decipad/editor-types';
import { css } from '@emotion/react';
import { PlateController, PlateEditor, getPlugin } from '@udecode/plate-common';
import { ErrorBoundary } from '@sentry/react';

export interface OutsideTabHiddenLanguageElementsProps {
  editor: DocSyncEditor;
  tabId?: string;
}

const needsRenderingLanguageElementTypes: Set<ElementKind> = new Set([
  ELEMENT_DATA_VIEW,
  ELEMENT_DROPDOWN,
  ELEMENT_LIVE_CONNECTION,
  ELEMENT_LIVE_DATASET,
  ELEMENT_INTEGRATION,
]);

const outsideTabContainerStyles = css({ display: 'none' });

const TabElementWrapper: FC<{
  element: TabElement['children'][number];
  editor: MyEditor;
}> = ({ editor, element }) => {
  const ref = useRef(element);
  if (needsRenderingLanguageElementTypes.has(element.type)) {
    const plugin = getPlugin(editor as unknown as PlateEditor, element.type);
    if (plugin?.isElement && plugin.component) {
      return (plugin.component as PlateComponent)({
        attributes: {
          'data-slate-node': 'element',
          ref,
        },
        element,
      });
    }
  }
  return null;
};

const TabElements: FC<{ tab: TabElement; editor: MyEditor }> = ({
  tab,
  editor,
}) => {
  return (
    <PlateController>
      {tab.children.map((element) => (
        <ErrorBoundary>
          <TabElementWrapper editor={editor} element={element} />
        </ErrorBoundary>
      ))}
    </PlateController>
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

  return (
    <div css={outsideTabContainerStyles}>
      {otherTabs.map((tab) =>
        tab.type === ELEMENT_TAB ? (
          <TabElements editor={editor.getTabEditor(tabId)} tab={tab} />
        ) : null
      )}
    </div>
  );
};
