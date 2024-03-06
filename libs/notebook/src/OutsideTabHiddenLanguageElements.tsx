import { FC } from 'react';
import { type DocSyncEditor } from '@decipad/docsync';
import {
  ELEMENT_DATA_VIEW,
  ELEMENT_DROPDOWN,
  ELEMENT_LIVE_CONNECTION,
  ELEMENT_LIVE_DATASET,
  ElementKind,
  MyEditor,
  PlateComponent,
  TabElement,
} from '@decipad/editor-types';
import { css } from '@emotion/react';
import { PlateEditor, getPlugin } from '@udecode/plate-common';

export interface OutsideTabHiddenLanguageElementsProps {
  editor: DocSyncEditor;
  tabId?: string;
}

const needsRenderingLanguageElementTypes: Set<ElementKind> = new Set([
  ELEMENT_DATA_VIEW,
  ELEMENT_DROPDOWN,
  ELEMENT_LIVE_CONNECTION,
  ELEMENT_LIVE_CONNECTION,
  ELEMENT_LIVE_DATASET,
]);

const containerStyles = css({ display: 'none' });

const TabElements: FC<{ tab: TabElement; editor: MyEditor }> = ({
  tab,
  editor,
}) => {
  return (
    <>
      {tab.children.map((element) => {
        if (needsRenderingLanguageElementTypes.has(element.type)) {
          const plugin = getPlugin(
            editor as unknown as PlateEditor,
            element.type
          );
          if (plugin?.isElement && plugin.component) {
            return (plugin.component as PlateComponent)({
              attributes: {
                'data-slate-node': 'element',
                ref: element.id,
              },
              element,
            });
          }
        }
        return null;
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

  return (
    <div css={containerStyles}>
      {otherTabs.map((tab) =>
        tab.type === 'tab' ? (
          <TabElements editor={editor.getTabEditor(tabId)} tab={tab} />
        ) : null
      )}
    </div>
  );
};
