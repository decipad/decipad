import {
  RemoteComputer,
  Parseable,
  ParseableDate,
} from '@decipad/remote-computer';
import {
  ELEMENT_CAPTION,
  ELEMENT_CODE_LINE_V2,
  ELEMENT_EXPRESSION,
  ELEMENT_VARIABLE_DEF,
  MyElement,
  useTEditorRef,
  VariableDefinitionElement,
} from '@decipad/editor-types';
import { insertNodes, requirePathBelowBlock } from '@decipad/editor-utils';
import {
  findNodePath,
  focusEditor,
  getNodeString,
  removeNodes,
  withoutNormalizing,
} from '@udecode/plate-common';
import { useCallback, useMemo } from 'react';
import { useRouteParams } from 'typesafe-routes/react-router';
import { notebooks } from '@decipad/routing';
import { useEditorController } from '@decipad/editor-hooks';
import { nanoid } from 'nanoid';

const getElementExpression = (element: MyElement): string => {
  if (element.type === ELEMENT_CODE_LINE_V2) {
    return getNodeString(element.children[1]);
  }
  return getNodeString(element).split('=')[1]?.trim() ?? getNodeString(element);
};

export const useCreateSuggestion = (
  element: MyElement,
  computer: RemoteComputer,
  lineId: string
) => {
  const controller = useEditorController();

  if (!controller) return;

  const fn = useCallback(() => {
    const scenarioId = controller.activeScenario || nanoid();

    if (!controller.activeScenario) {
      controller.createScenario(scenarioId);
    }
    controller.setSuggestion(scenarioId, lineId, getElementExpression(element));
  }, []);
  return fn;
};
