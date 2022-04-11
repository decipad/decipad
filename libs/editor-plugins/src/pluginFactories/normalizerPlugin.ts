import { isElement } from '@decipad/editor-types';
import { PlateEditor, createPluginFactory, WithOverride } from '@udecode/plate';
import { Element, Editor, NodeEntry, Transforms, Node } from 'slate';

type NormalizerPlugin = (editor: Editor) => (entry: NodeEntry) => boolean;

type ElementWithType = Element & { type: string };
interface NormalizerPluginProps {
  name: string;
  elementType?: ElementWithType['type'];
  acceptableElementProperties?: string[];
  acceptableSubElements?: string[];
  plugin: NormalizerPlugin;
}

type NormalizerOverrideProps = Omit<NormalizerPluginProps, 'name'>;

const EXPECTED_ELEMENT_PROPERTIES = ['type', 'id', 'children'];

const withRemoveUnacceptableElementProperties = (
  editor: Editor,
  acceptableElementProperties: NormalizerPluginProps['acceptableElementProperties'],
  acceptableSubElements: NormalizerPluginProps['acceptableSubElements'] = []
) => {
  if (!acceptableElementProperties) {
    return () => false;
  }
  const acceptable = new Set(
    [...acceptableElementProperties].concat(EXPECTED_ELEMENT_PROPERTIES)
  );
  const acceptableSubElementNames = new Set(acceptableSubElements);
  const isNotAcceptableSubElement = (node: Node): boolean => {
    return isElement(node) && !acceptableSubElementNames.has(node.type);
  };
  return (entry: NodeEntry): boolean => {
    const [node, path] = entry;
    const propertiesToRemove: string[] = [];
    for (const key of Object.keys(node)) {
      if (!acceptable.has(key)) {
        propertiesToRemove.push(key);
      }
    }
    if (propertiesToRemove.length > 0) {
      Transforms.unsetNodes(editor, propertiesToRemove, { at: path });
      return true;
    }
    if (isElement(node)) {
      const removeIndex =
        node?.children?.findIndex(isNotAcceptableSubElement) || -1;
      if (removeIndex >= 0) {
        const removePath = [...path, removeIndex];
        Transforms.delete(editor, { at: removePath });
        return true;
      }
    }

    return false;
  };
};

const withNormalizerOverride = ({
  plugin,
  elementType,
  acceptableElementProperties,
}: NormalizerOverrideProps): WithOverride => {
  return (editor: PlateEditor) => {
    const { normalizeNode } = editor;
    const newNormalize = plugin(editor);

    const removeUnacceptableElementProperties =
      withRemoveUnacceptableElementProperties(
        editor,
        acceptableElementProperties
      );

    // eslint-disable-next-line no-param-reassign
    editor.normalizeNode = (entry: NodeEntry) => {
      const [node] = entry;
      if (elementType && !Element.isElement(node)) {
        return normalizeNode(entry);
      }
      if (elementType && (node as ElementWithType).type !== elementType) {
        // no match, break early
        return normalizeNode(entry);
      }
      if (elementType && acceptableElementProperties) {
        if (removeUnacceptableElementProperties(entry)) {
          return;
        }
      }
      if (newNormalize(entry)) {
        return;
      }

      return normalizeNode(entry);
    };
    return editor;
  };
};

export const createNormalizerPluginFactory = ({
  name,
  ...props
}: NormalizerPluginProps): ReturnType<typeof createPluginFactory> =>
  createPluginFactory({
    key: name,
    withOverrides: withNormalizerOverride(props),
  });
