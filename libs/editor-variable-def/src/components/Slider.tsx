import { ClientEventsContext } from '@decipad/client-events';
import {
  ELEMENT_SLIDER,
  PlateComponent,
  SliderElement,
  VariableSliderElement,
  useTEditorRef,
} from '@decipad/editor-types';
import { useNodePath, useParentNode } from '@decipad/editor-hooks';
import { assertElementType, mutateText } from '@decipad/editor-utils';
import { useIsEditorReadOnly } from '@decipad/react-contexts';
import { Slider as UISlider } from '@decipad/ui';
import { useCallback, useContext, useEffect, useState } from 'react';
import { useVariableEditorContext } from './VariableEditorContext';
import assert from 'assert';
import { parseNumberWithUnit } from '@decipad/computer';
import { getNodeString } from '@udecode/plate-common';
import debounce from 'lodash.debounce';

/**
 * Returns a tuple with the current sliders value,
 * and a function for when the slider changes (by the user dragging the slider)
 */
function useOnSliderChange(
  element: SliderElement
): [number, (newValue: number) => void, (toggleSync: boolean) => void] {
  const editor = useTEditorRef();
  const path = useNodePath(element);

  const parent: VariableSliderElement | undefined = useParentNode(element);
  assert(parent != null, 'parent cannot be null');

  const [, expression] = parent.children;

  // We keep an extra state, just so the feedback to the user
  // from dragging the slider is instant.
  const [sliderValue, setSliderValue] = useState(0);

  const [syncValues, setSyncValues] = useState(true);

  useEffect(() => {
    if (!syncValues) return;
    const [value] = parseNumberWithUnit(getNodeString(expression)) ?? [];

    if (sliderValue !== value) {
      setSliderValue(value ?? 0);
    }
  }, [syncValues, sliderValue, expression]);

  const onChange = useCallback(
    (newValue: number) => {
      if (!path) return;

      const [value, rest, prefix] =
        parseNumberWithUnit(getNodeString(expression)) ?? [];

      if (newValue === value) {
        return;
      }

      setSliderValue(newValue);

      // The path of the expression is 1.
      // It goes: Caption -> Expression -> Slider.
      const expressionPath = [...path];
      expressionPath[expressionPath.length - 1] = 1;

      mutateText(
        editor,
        expressionPath
      )(`${prefix}${newValue}${rest ?? expression ?? ''}`);
    },
    [editor, expression, path]
  );

  return [sliderValue, onChange, setSyncValues];
}

export const Slider: PlateComponent = ({ attributes, element, children }) => {
  assertElementType(element, ELEMENT_SLIDER);
  const [value, onChange, setSyncValues] = useOnSliderChange(element);

  // Analytics
  const userEvents = useContext(ClientEventsContext);
  const isReadOnly = useIsEditorReadOnly();
  const onCommit = useCallback(() => {
    setSyncValues(true);
    userEvents({
      type: 'action',
      action: 'widget value updated',
      props: {
        variant: 'slider',
        isReadOnly,
      },
    });
  }, [isReadOnly, userEvents, setSyncValues]);

  const { color } = useVariableEditorContext();

  return (
    <div {...attributes} contentEditable={false}>
      {children}
      <UISlider
        {...element}
        min={Number(element.min)}
        max={Number(element.max)}
        step={Number(element.step)}
        onChange={(e) => {
          setSyncValues(false);
          onChange(e);
        }}
        value={value ?? 0}
        color={color}
        onCommit={onCommit}
      />
    </div>
  );
};
