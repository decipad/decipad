import { ELEMENT_METRIC } from '@decipad/editor-types';
import type { InteractiveLanguageElement } from '../types';
import { assertElementType } from '@decipad/editor-utils';
import { AggregationType, availableAggregations } from '@decipad/language-aggregations';
import { parseElementAsVariableAssignment } from '../utils/parseElementAsVariableAssignment';
import { getExprRef } from '@decipad/computer';
import { Result } from '@decipad/language-interfaces';
import { Program } from '@decipad/computer-interfaces';

export const Metric: InteractiveLanguageElement = {
  type: ELEMENT_METRIC,
  getParsedBlockFromElement: (_editor, computer, element) => {
    assertElementType(element, ELEMENT_METRIC);

    if (element.aggregation == null) {
      // TODO: what should we return here?
      return [];
    }

    const result = computer.getBlockIdResult(element.blockId);
    if (result == null || result.type === 'identified-error') {
      // TODO: We should probably error out here.
      // Prompting the user to change the block.
      return [];
    }

    if (result.result.type.kind !== 'column') {
      // TODO: should probably also error out.
      return [];
    }

    const columnResult = result.result as Result.Result<'column'>;

    const aggregations = availableAggregations(columnResult.type.cellType);
    const usedAggregation = aggregations.find(a => a.id === element.aggregation)

    if (usedAggregation == null) {
      // Should error out as well.
      // Although this is unlikely to happen. And would be normalized away.
      return [];
    }

    let usedComparisonAggregation: AggregationType | undefined;
    upper: if (element.comparisonAggregation != null) {
      // TODO: how would this case be handled?
      // Should we produce anything if the comparison aggregation is null?

      const comparisonResult = computer.getBlockIdResult(element.comparisonBlockId);
      if (comparisonResult == null || comparisonResult.type === 'identified-error' || comparisonResult.result.type.kind !== 'column') {
        break upper;
      }

      const comparisonColumnResult = comparisonResult.result as Result.Result<'column'>;

      const comparisonAggregation = availableAggregations(comparisonColumnResult.type.cellType)
      usedComparisonAggregation = comparisonAggregation.find(a => a.id === element.comparisonAggregation);
    }

    const programs: Program[] = [];

    // What to do with sum: ''?

    if (usedComparisonAggregation != null) {
      programs.push(parseElementAsVariableAssignment(`${element.id}-comparison`, getExprRef(`${element.id}-comparison`), usedComparisonAggregation.expression(element.comparisonBlockId, { sum: '' }), true, [element.id]));
    }

    if (usedAggregation != null) {
      programs.push(parseElementAsVariableAssignment(element.id, getExprRef(element.id), usedAggregation.expression(element.blockId, { sum: '' })));
    }

    return programs.flat()
  }
};
