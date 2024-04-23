import { ClientEventsContext } from '@decipad/client-events';
import type {
  ExpressionElement,
  PlateComponent,
  SliderElement,
} from '@decipad/editor-types';
import {
  ELEMENT_EXPRESSION,
  ELEMENT_SLIDER,
  ELEMENT_VARIABLE_DEF,
  useMyEditorRef,
} from '@decipad/editor-types';
import {
  assertElementType,
  isElementOfType,
  mutateText,
} from '@decipad/editor-utils';
import {
  ControllerProvider,
  useIsEditorReadOnly,
} from '@decipad/react-contexts';
import { Slider as UISlider } from '@decipad/ui';
import { useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useVariableEditorContext } from './VariableEditorContext';
import assert from 'assert';
import { parseNumberWithUnit } from '@decipad/computer';
import { findNodePath, getNodeString } from '@udecode/plate-common';
import { useParentNode } from '@decipad/editor-hooks';
import { useNavigate } from 'react-router-dom';
import { notebooks, useRouteParams } from '@decipad/routing';

// TODO this is defined elsewhere in the project, find somewhere sensible to put it!
export const useScenarioNavigate = () => {
  const routeParams = useRouteParams(notebooks({}).notebook);
  const selectedScenario = routeParams.scenario;
  const nav = useNavigate();

  const notebookNav = notebooks({}).notebook;
  const go = useCallback(
    (params: Partial<Parameters<typeof notebookNav>[0]>, replace = false) => {
      nav(`${notebookNav({ ...routeParams, ...params }).$}`, { replace });
    },
    [nav, notebookNav, routeParams]
  );

  const setSelectedScenario = useCallback(
    (scenarioId: string | undefined) => {
      go({ scenario: scenarioId });
    },
    [go]
  );

  return [selectedScenario, setSelectedScenario] as const;
};

/**
 * Grabs the expression element from a slider.
 * Taking into account that it could be part of a column element.
 */
function useSliderParentExpression(
  element: SliderElement
): ExpressionElement | undefined {
  const parent = useParentNode(element);
  return useMemo(() => {
    if (
      !parent ||
      !isElementOfType(parent, ELEMENT_VARIABLE_DEF) ||
      parent.variant !== 'slider'
    ) {
      return;
    }
    const expressionElement = parent.children[1];
    if (!isElementOfType(expressionElement, ELEMENT_EXPRESSION)) {
      return;
    }

    return expressionElement;
  }, [parent]);
}

/**
 * Returns a tuple with the current sliders value,
 * and a function for when the slider changes (by the user dragging the slider)
 */
function useOnSliderChange(
  element: SliderElement
): [number, (newValue: number) => void, (toggleSync: boolean) => void] {
  const editor = useMyEditorRef();
  const path = findNodePath(editor, element);
  assert(path != null, 'path must always be defined');
  const [scenarioId] = useScenarioNavigate();
  const controller = useContext(ControllerProvider);

  const scenario = scenarioId ? controller?.scenarios[scenarioId] : undefined;
  const scenarioExpression = scenario
    ? scenario.suggestions[element.id]
    : undefined;
  const expressionElement = useSliderParentExpression(element);
  const expression =
    scenarioExpression ||
    (expressionElement ? getNodeString(expressionElement) : undefined);

  // We keep an extra state, just so the feedback to the user
  // from dragging the slider is instant.
  const [sliderValue, setSliderValue] = useState(0);
  const [syncValues, setSyncValues] = useState(true);

  useEffect(() => {
    if (!syncValues || !expression) return;
    const [value] = parseNumberWithUnit(expression) ?? [];

    // TODO update scenario value if we're in a scenario
    if (sliderValue !== value) {
      setSliderValue(value ?? 0);
    }
  }, [editor, path, sliderValue, syncValues, element, expression]);

  const onChange = useCallback(
    (newValue: number) => {
      if (!path || !expression) return;

      // The path of the expression is 1.
      // It goes: Caption -> Expression -> Slider.
      const expressionPath = [...path];
      expressionPath[expressionPath.length - 1] = 1;

      const values = parseNumberWithUnit(
        expression.length === 0 ? '0' : expression
      );

      if (values == null) {
        console.error('Slider could not parse value with unit');
        return;
      }

      const [value, rest, prefix] = values;

      if (newValue === value) {
        return;
      }

      setSliderValue(newValue);

      const newText = `${prefix}${newValue}${rest ?? expression ?? ''}`;
      if (scenario && scenarioId) {
        controller?.setSuggestion(scenarioId, element.id, newText);
      } else {
        mutateText(editor, expressionPath)(newText);
      }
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
      segmentEvent: {
        type: 'action',
        action: 'widget value updated',
        props: {
          variant: 'slider',
          isReadOnly,
        },
      },
      gaEvent: {
        category: 'widget',
        action: 'widget value updated',
        label: 'slider',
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
