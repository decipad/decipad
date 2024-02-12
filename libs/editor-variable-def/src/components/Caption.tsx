import { Caption as UICaption, Tooltip, cssVar, p12Bold } from '@decipad/ui';
import {
  ELEMENT_CAPTION,
  ELEMENT_VARIABLE_DEF,
  PlateComponent,
  UserIconKey,
  useMyEditorRef,
  VariableDefinitionElement,
} from '@decipad/editor-types';
import { getNodeString, insertText, isElement } from '@udecode/plate-common';
import { getAboveNodeSafe } from '@decipad/editor-utils';
import {
  usePathMutatorCallback,
  useEnsureValidVariableName,
  useNodePath,
} from '@decipad/editor-hooks';
import { useIsEditorReadOnly } from '@decipad/react-contexts';
import { useCallback, useContext, useRef, useState } from 'react';
import { useFocused } from 'slate-react';
import { ClientEventsContext } from '@decipad/client-events';
import { useVariableEditorContext } from './VariableEditorContext';
import { useGeneratedName } from '../hooks/useGeneratedName';
import { css } from '@emotion/react';

export const Caption: PlateComponent = ({ attributes, element, children }) => {
  if (element?.type !== ELEMENT_CAPTION) {
    throw new Error(`Caption is meant to render caption elements`);
  }

  const editor = useMyEditorRef();
  const focused = useFocused();
  const userEvents = useContext(ClientEventsContext);

  const path = useNodePath(element);
  const setIcon = usePathMutatorCallback(editor, path, 'icon', 'Caption');
  const setColor = usePathMutatorCallback(editor, path, 'color', 'Caption');
  const setLabel = useCallback(
    (newOption: string) => {
      insertText(editor, newOption, {
        at: path,
      });
    },
    [editor, path]
  );

  const { generate } = useGeneratedName({
    element,
    setIcon,
    setColor,
    setLabel,
  });

  const [isGeneratingName, setIsGeneratingName] = useState(false);

  const handleGenerateName = useCallback(async () => {
    setIsGeneratingName(true);

    await generate();

    setIsGeneratingName(false);
  }, [generate]);

  // Captions are not editable in read mode.
  const isEditable = !useIsEditorReadOnly();
  const { color } = useVariableEditorContext();

  // ensure variable name is unique
  const parent = getAboveNodeSafe<VariableDefinitionElement>(editor, {
    at: path,
    match: (node) => {
      return isElement(node) && node.type === ELEMENT_VARIABLE_DEF;
    },
  });

  const tooltip = useEnsureValidVariableName(element, [parent?.[0].id]);

  // Analytics
  const nodeText = getNodeString(element);
  const oldStr = useRef(nodeText);

  // Not focused because we don't want to update everytime the user types,
  // just when they are done typing, which we assume is when they click away.
  if (nodeText !== oldStr.current && !focused) {
    oldStr.current = getNodeString(element);
    userEvents({
      type: 'action',
      action: 'widget renamed',
      props: {
        variant: parent?.[0].variant || 'expression',
      },
    });
  }

  const caption = (
    <div
      {...attributes}
      contentEditable={isEditable}
      suppressContentEditableWarning
      data-testid="widget-caption"
    >
      <UICaption
        color={color}
        onChangeIcon={setIcon}
        onChangeColor={setColor}
        icon={element.icon as UserIconKey}
        empty={getNodeString(element).length === 0}
        GenerateNameComponent={
          <div
            contentEditable="false"
            css={{
              display: 'flex',
            }}
          >
            <button css={buttonStyles} onClick={handleGenerateName}>
              AI
            </button>
          </div>
        }
      >
        {!isGeneratingName ? (
          children
        ) : (
          <span contentEditable="false">Generating..</span>
        )}
      </UICaption>
    </div>
  );

  return tooltip ? (
    <Tooltip side="left" hoverOnly open trigger={caption}>
      {tooltip}
    </Tooltip>
  ) : (
    caption
  );
};

const buttonStyles = css(p12Bold, {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',

  border: 'none',
  cursor: 'pointer',
  outline: 'none',
  whiteSpace: 'nowrap',
  padding: '2px 4px',
  borderRadius: '4px',
  marginRight: 8,
  backgroundColor: cssVar('backgroundSubdued'),

  ':hover': {
    backgroundColor: cssVar('backgroundDefault'),
  },
});
