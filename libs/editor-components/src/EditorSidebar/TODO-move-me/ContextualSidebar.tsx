import { useEditorChange } from '@decipad/editor-hooks';
import { useMyEditorRef } from '@decipad/editor-types';
import { useCallback, useMemo } from 'react';
import { useBlockSelectionSelectors } from '@udecode/plate-selection';
import { mapValues } from 'lodash';
import { getSelectedNodesForSidebar } from './getSelectedNodesForSidebar';
import { groupNodesByType } from './groupNodesByType';
import { NodeProxiesByType, proxyFactoriesByType } from './sidebarNodeProxies';
import { proxyFormsByType } from './sidebarProxyForms';

export const ContextualSidebar = () => {
  const editor = useMyEditorRef();

  const selectedBlockIds = Array.from(
    useBlockSelectionSelectors().selectedIds()
  ) as string[];

  const selectedNodes = useEditorChange(
    useCallback(
      () => getSelectedNodesForSidebar(editor, selectedBlockIds),
      [editor, selectedBlockIds]
    )
  );

  const nodeProxies = useMemo(() => {
    const groupedNodes = groupNodesByType(selectedNodes);

    return mapValues(groupedNodes, (nodes, type) =>
      proxyFactoriesByType[type as keyof typeof proxyFactoriesByType]?.(
        nodes as any
      )
    ) as Partial<NodeProxiesByType>;
  }, [selectedNodes]);

  return (
    <>
      {Object.entries(nodeProxies).map(([type, proxy]) => {
        if (!proxy) return;
        const Form = proxyFormsByType[type as keyof typeof proxyFormsByType];
        return <Form proxy={proxy as any} />;
      })}
    </>
  );
};
