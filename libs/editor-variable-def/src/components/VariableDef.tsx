import { ClientEventsContext } from '@decipad/client-events';
import { type SerializedType } from '@decipad/remote-computer';
import {
  DraggableBlock,
  useDragAndDropGetAxis,
  useDragAndDropOnDrop,
  useTextTypeInference,
} from '@decipad/editor-components';
import type {
  PlateComponent,
  VariableDropdownElement,
  VariableSliderElement,
} from '@decipad/editor-types';
import {
  ELEMENT_DISPLAY,
  ELEMENT_VARIABLE_DEF,
  useMyEditorRef,
} from '@decipad/editor-types';
import {
  assertElementType,
  isDragAndDropHorizontal,
  mutateText,
} from '@decipad/editor-utils';
import { useNodePath, usePathMutatorCallback } from '@decipad/editor-hooks';
import {
  ControllerProvider,
  useEditorStylesContext,
  useIsEditorReadOnly,
} from '@decipad/react-contexts';
import { VariableEditor } from '@decipad/ui';
import { findNodePath, getNode, getNodeString } from '@udecode/plate-common';
import type { AvailableSwatchColor } from 'libs/ui/src/utils';
import { useCallback, useContext, useEffect, useState } from 'react';
import { useTurnIntoProps } from '../utils/useTurnIntoProps';
import { VariableEditorContextProvider } from './VariableEditorContext';
import { useScenarioNavigate } from './Slider';
import {
  useCreateSuggestionMutation,
  useGetSuggestionsByScenarioIdQuery,
} from '@decipad/graphql-client';

export const VariableDef: PlateComponent = ({
  attributes,
  element,
  children,
}) => {
  assertElementType(element, ELEMENT_VARIABLE_DEF);
  const [scenarioId] = useScenarioNavigate();
  const controller = useContext(ControllerProvider);

  const [scenario, setScenario] = useState<any>(undefined);

  const editor = useMyEditorRef();
  const readOnly = useIsEditorReadOnly();
  const userEvents = useContext(ClientEventsContext);
  const path = useNodePath(element);

  const sliderElementPath = useNodePath(
    (element as VariableSliderElement).children[2]
  );
  // Slider
  const onChangeMax = usePathMutatorCallback(
    editor,
    sliderElementPath,
    'max',
    'VariableDef'
  );
  const onChangeMin = usePathMutatorCallback(
    editor,
    sliderElementPath,
    'min',
    'VariableDef'
  );
  const onChangeStep = usePathMutatorCallback(
    editor,
    sliderElementPath,
    'step',
    'VariableDef'
  );

  const dropDownElementPath = useNodePath(element.children[1]);
  const onChangeSmartSelection = usePathMutatorCallback(
    editor,
    dropDownElementPath,
    'smartSelection',
    'VariableDef'
  );

  const inferredType = useTextTypeInference(element);

  const onChangeTypeMutator = usePathMutatorCallback(
    editor,
    path,
    'coerceToType',
    'VariableDef'
  );
  const onChangeType = useCallback(
    (type: SerializedType | 'smart-selection' | undefined): void => {
      // Analytics
      userEvents({
        segmentEvent: {
          type: 'action',
          action: 'widget type changed',
          props: {
            variant: element.variant,
            ...(element.variant === 'date' &&
              type !== 'smart-selection' &&
              type?.kind === 'date' && {
                subVar: type.date,
              }),
            isReadOnly: readOnly,
            newType:
              type === 'smart-selection' ? 'smart-selection' : type?.kind || '',
          },
        },
      });

      // Used for dropdown widget
      if (type === 'smart-selection') {
        onChangeSmartSelection(
          !(element as VariableDropdownElement).children[1].smartSelection
        );
      } else {
        // When dropdown widget changes to text ot input, it is no longer a smart selection
        if (element.variant === 'dropdown') {
          onChangeSmartSelection(false);
        }
        onChangeTypeMutator(type);
      }
    },
    [onChangeTypeMutator, onChangeSmartSelection, element, userEvents, readOnly]
  );

  const [, createSuggestion] = useCreateSuggestionMutation();
  const [suggestions, getSuggestions] = useGetSuggestionsByScenarioIdQuery({
    variables: {
      scenarioId: scenarioId!, // We can use ! because this pauses if scenarioId isn't present
    },
    pause: !scenarioId,
  });

  useEffect(() => {
    setInterval(() => {
      getSuggestions();
    }, 1000);
  }, []);

  useEffect(() => {
    // console.log(suggestions.data);
  }, [suggestions]);

  const secondChild = element.children[1];

  const onChangeValue = useCallback(
    (value: string | undefined) => {
      const textPath = findNodePath(editor, secondChild);
      if (scenarioId && value) {
        createSuggestion({
          value: value.toString(),
          blockId: element.id,
          scenarioId,
        });
      }
      if (textPath) {
        mutateText(editor, textPath)(value?.toString() ?? '');
      }

      if (element.variant === 'date') {
        editor.deselect();
      }
    },
    [editor, element.variant, secondChild, createSuggestion, scenarioId]
  );

  const isHorizontal = isDragAndDropHorizontal(false, editor, path);
  const getAxis = useDragAndDropGetAxis({ isHorizontal });
  const onDrop = useDragAndDropOnDrop({ editor, element, path, isHorizontal });

  const { color: defaultColor } = useEditorStylesContext();

  const turnIntoProps = useTurnIntoProps(element);

  const { color = defaultColor } = element.children[0];

  return (
    <DraggableBlock
      blockKind="interactive"
      element={element}
      accept={
        isHorizontal ? [ELEMENT_VARIABLE_DEF, ELEMENT_DISPLAY] : undefined
      }
      getAxis={getAxis}
      onDrop={onDrop}
      contentEditable={true}
      suppressContentEditableWarning
      id={element.id}
      dependencyId={element.id}
      {...turnIntoProps}
      {...attributes}
    >
      <VariableEditorContextProvider
        value={{ color: color as AvailableSwatchColor }}
      >
        <VariableEditor
          variant={element.variant}
          onChangeMax={onChangeMax}
          onChangeMin={onChangeMin}
          onChangeStep={onChangeStep}
          max={
            element.variant === 'slider' ? element.children[2]?.max : undefined
          }
          min={
            element.variant === 'slider' ? element.children[2]?.min : undefined
          }
          step={
            element.variant === 'slider' ? element.children[2]?.step : undefined
          }
          color={color as AvailableSwatchColor}
          readOnly={readOnly}
          type={element.coerceToType ?? inferredType}
          onChangeType={onChangeType}
          value={getNodeString(element.children[1])}
          onChangeValue={onChangeValue}
          smartSelection={
            element.variant === 'dropdown'
              ? element.children[1].smartSelection
              : false
          }
        >
          {children}
        </VariableEditor>
      </VariableEditorContextProvider>
    </DraggableBlock>
  );
};
