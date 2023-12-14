import { ELEMENT_CODE_LINE_V2, MyElement } from '@decipad/editor-types';
import { getNodeString } from '@udecode/plate-common';
import { useCallback } from 'react';
import { useEditorController } from '@decipad/editor-hooks';
import { nanoid } from 'nanoid';

const getElementExpression = (element: MyElement): string => {
  if (element.type === ELEMENT_CODE_LINE_V2) {
    return getNodeString(element.children[1]);
  }
  return getNodeString(element).split('=')[1]?.trim() ?? getNodeString(element);
};

export const useCreateSuggestion = (element: MyElement, lineId: string) => {
  const controller = useEditorController();

  if (!controller) return;

  const fn = useCallback(() => {
    const scenarioId = controller.activeScenario || nanoid();

    if (!controller.activeScenario) {
      controller.createScenario(scenarioId);
      controller.setActiveScenario(scenarioId);
    }
    controller.setSuggestion(scenarioId, lineId, getElementExpression(element));
  }, [controller]);
  return fn;
};
