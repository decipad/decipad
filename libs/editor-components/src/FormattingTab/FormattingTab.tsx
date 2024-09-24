import { useEditorChange } from '@decipad/editor-hooks';
import { MyNode, useMyEditorRef } from '@decipad/editor-types';
import { useCallback, useMemo } from 'react';
import { useBlockSelectionSelectors } from '@udecode/plate-selection';
import { getSelectedNodes } from '@decipad/editor-utils';
import {
  proxyFactories,
  proxyFormsByKey,
  ProxyFactoryConfig,
} from './node-proxies';
import { match } from '@udecode/plate-common';
import { NotebookFormatting } from './NotebookFormatting';

const proxyFactoryMatchesNode = (
  { match: predicate }: ProxyFactoryConfig<any, any>,
  node: MyNode
) => match(node, null as any, predicate);

export const FormattingTab = () => {
  const editor = useMyEditorRef();

  const selectedBlockIds = Array.from(
    useBlockSelectionSelectors().selectedIds()
  ) as string[];

  const selectedNodes = useEditorChange(
    useCallback(
      () => getSelectedNodes(editor, selectedBlockIds),
      [editor, selectedBlockIds]
    )
  );

  /**
   * Return the form for the first proxy factory that matches all selected
   * nodes that have forms (i.e. nodes that don't have forms are ignored).
   */
  const form = useMemo(() => {
    const selectedNodesWithProxies = selectedNodes.filter((node) =>
      proxyFactories.some((factory) => proxyFactoryMatchesNode(factory, node))
    );
    if (!selectedNodesWithProxies.length) return null;

    const proxyFactoryConfig = proxyFactories.find((factory) =>
      selectedNodesWithProxies.every((node) =>
        proxyFactoryMatchesNode(factory, node)
      )
    );
    if (!proxyFactoryConfig) return null;

    const { key: proxyKey, factory } = proxyFactoryConfig;
    const Form = proxyFormsByKey[proxyKey];
    const proxy = factory(selectedNodesWithProxies as any);

    return <Form proxy={proxy as any} />;
  }, [selectedNodes]);

  // Default to NotebookFormatting if no other form is visible
  return form ?? <NotebookFormatting />;
};
