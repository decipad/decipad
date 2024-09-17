import { useEditorChange } from '@decipad/editor-hooks';
import { MyNode, useMyEditorRef } from '@decipad/editor-types';
import { useCallback, useMemo } from 'react';
import { useBlockSelectionSelectors } from '@udecode/plate-selection';
import { getSelectedNodesForSidebar } from './getSelectedNodesForSidebar';
import { proxyFactories } from './sidebarNodeProxies';
import { proxyFormsByKey } from './sidebarProxyForms';
import { match } from '@udecode/plate-common';
import { ProxyFactoryConfig } from './types';
import { useEditorController } from '@decipad/notebook-state';
import { useWriteOnBlur } from './ProxyStringField';
import { InputField } from '@decipad/ui';

const proxyFactoryMatchesNode = (
  { match: predicate }: ProxyFactoryConfig<any, any>,
  node: MyNode
) => match(node, null as any, predicate);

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

const NotebookFormatting = () => {
  const editorController = useEditorController();
  const title = editorController.useTitle();

  const [value, setValue, { onFocus, onBlur, onSubmit }] = useWriteOnBlur(
    title ?? '',
    (newTitle) => editorController.setTitle(newTitle)
  );

  return (
    <InputField
      type="text"
      size="small"
      label="Notebook title"
      value={value}
      // placeholder={varies ? 'Multiple' : ''}
      onChange={(newValue) => setValue(newValue)}
      onFocus={onFocus}
      onBlur={onBlur}
      onEnter={onSubmit}
    />
  );
};
