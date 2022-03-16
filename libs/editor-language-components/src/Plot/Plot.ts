import { utils } from '@decipad/editor-bits';
import { Element, ELEMENT_PLOT, PlotElement } from '@decipad/editor-types';
import { InteractiveLanguageElement } from '../types';
import { createPlotPlugin } from './PlotPlugin';
import { weakMapMemoizeInteractiveElementOutput } from '../utils/weakMapMemoizeInteractiveElementOutput';

const { astNode } = utils;

export const Plot: InteractiveLanguageElement = {
  type: ELEMENT_PLOT,
  pluginFactory: createPlotPlugin,
  resultsInNameAndExpression: true,
  getNameAndExpressionFromElement: weakMapMemoizeInteractiveElementOutput(
    (element: Element) => {
      const { sourceVarName } = element as PlotElement;
      if (!sourceVarName) {
        return null;
      }
      return {
        name: sourceVarName,
        expression: astNode('ref', sourceVarName),
      };
    }
  ),
};
