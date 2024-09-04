import { useEditorChange } from '@decipad/editor-hooks';
import { useMyEditorRef } from '@decipad/editor-types';
import { useCallback, useMemo } from 'react';
import { useBlockSelectionSelectors } from '@udecode/plate-selection';
import { groupBy, mapValues } from 'lodash';
import { getSelectedNodesForSidebar } from './getSelectedNodesForSidebar';
import { NodeProxiesByKey, proxyFactories } from './sidebarNodeProxies';
import { proxyFormsByKey } from './sidebarProxyForms';
import { match } from '@udecode/plate-common';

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
    const groupedNodes = groupBy(
      selectedNodes,
      (node) =>
        Object.entries(proxyFactories).find(([, { match: predicate }]) =>
          match(node, null as any, predicate)
        )?.[0]
    );

    delete groupedNodes.undefined;

    return mapValues(groupedNodes, (nodes, key) => {
      const proxyFactory = proxyFactories[key as keyof typeof proxyFactories];
      if (!proxyFactory) return;
      return proxyFactory.factory(nodes as any);
    }) as NodeProxiesByKey;
  }, [selectedNodes]);

  return (
    <div css={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      {Object.entries(nodeProxies).map(([key, proxy]) => {
        if (!proxy) return;
        const Form = proxyFormsByKey[key as keyof typeof proxyFormsByKey];
        return <Form key={key} proxy={proxy as any} />;
      })}
    </div>
  );
};
