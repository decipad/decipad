import {
  createPluginFactory,
  deleteText,
  getTEditor,
  isElement,
  PluginOptions,
  TEditor,
  unsetNodes,
  Value,
  WithOverride,
} from '@udecode/plate';
import { Element, Node } from 'slate';
import { MyEditor, MyNodeEntry, MyValue } from '@decipad/editor-types';

type NormalizerPlugin = (editor: MyEditor) => (entry: MyNodeEntry) => boolean;

type ElementWithType = Element & { type: string };
interface NormalizerPluginProps {
  name: string;
  elementType?: ElementWithType['type'] | Array<ElementWithType['type']>;
  acceptableElementProperties?: string[];
  acceptableSubElements?: string[];
  plugin?: NormalizerPlugin;
}

type NormalizerOverrideProps = Omit<NormalizerPluginProps, 'name'>;

const EXPECTED_ELEMENT_PROPERTIES = ['type', 'id', 'children'];

const withRemoveUnacceptableElementProperties = (
  editor: TEditor<Value>,
  acceptableElementProperties?: NormalizerPluginProps['acceptableElementProperties'],
  acceptableSubElements?: NormalizerPluginProps['acceptableSubElements']
) => {
  const acceptable =
    acceptableElementProperties &&
    new Set(
      [...acceptableElementProperties].concat(EXPECTED_ELEMENT_PROPERTIES)
    );
  const acceptableSubElementNames =
    acceptableSubElements && new Set(acceptableSubElements);
  const isNotAcceptableSubElement = (node: Node): boolean => {
    return (
      !isElement(node) ||
      (acceptableSubElementNames &&
        !acceptableSubElementNames.has(node.type)) ||
      false
    );
  };
  return (entry: MyNodeEntry): boolean => {
    const [node, path] = entry;
    const propertiesToRemove: string[] = [];
    if (acceptable) {
      for (const key of Object.keys(node)) {
        if (!acceptable.has(key)) {
          propertiesToRemove.push(key);
        }
      }
    }
    if (propertiesToRemove.length > 0) {
      unsetNodes(editor, propertiesToRemove, { at: path });
      return true;
    }
    if (isElement(node)) {
      const removeIndex =
        node?.children?.findIndex(isNotAcceptableSubElement) || -1;
      if (removeIndex >= 0) {
        const removePath = [...path, removeIndex];
        deleteText(editor, { at: removePath });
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
  acceptableSubElements,
}: NormalizerOverrideProps): WithOverride<PluginOptions, MyValue, MyEditor> => {
  return (e) => {
    const editor = getTEditor<MyValue, MyEditor>(e);

    const { normalizeNode } = editor;
    const newNormalize = plugin && plugin(editor);

    const removeUnacceptableElementProperties =
      withRemoveUnacceptableElementProperties(
        editor,
        acceptableElementProperties,
        acceptableSubElements
      );

    const acceptedTypes: Array<ElementWithType['type']> | undefined =
      elementType == null || Array.isArray(elementType)
        ? elementType
        : [elementType];

    // eslint-disable-next-line no-param-reassign
    editor.normalizeNode = (entry) => {
      const [node] = entry;

      if (!acceptedTypes || isElement(node)) {
        if (acceptedTypes) {
          if (acceptedTypes.indexOf((node as ElementWithType).type) < 0) {
            // no match, break early
            return normalizeNode(entry);
          }
          if (removeUnacceptableElementProperties(entry)) {
            return;
          }
        }
        if (newNormalize && newNormalize(entry)) {
          return;
        }
      }
      return normalizeNode(entry);
    };
    return editor as any;
  };
};

export const createNormalizerPluginFactory = ({
  name,
  ...props
}: NormalizerPluginProps): ReturnType<typeof createPluginFactory> => {
  return createPluginFactory({
    key: name,
    withOverrides: withNormalizerOverride(props),
  });
};
