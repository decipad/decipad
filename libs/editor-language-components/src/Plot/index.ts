import { utils } from '@decipad/editor-bits';
import { Element, ELEMENT_PLOT, PlotElement } from '@decipad/editor-types';
import { InteractiveLanguageElement } from '../types';
import { createPlotPlugin } from './PlotPlugin';
import { weakMapMemoizeInteractiveElementOutput } from '../utils/weakMapMemoizeInteractiveElementOutput';

const { astNode } = utils;

export const Input: InteractiveLanguageElement = {
  type: ELEMENT_PLOT,
  pluginFactory: createPlotPlugin,
  resultsInNameAndExpression: true,
  getNameAndExpressionFromElement: weakMapMemoizeInteractiveElementOutput(
    (element: Element) => {
      const { id, sourceVarName: name } = element as PlotElement;
      if (!name) {
        return null;
      }
      return {
        name,
        expression: astNode('ref', name),
      };
    }
  ),
};
