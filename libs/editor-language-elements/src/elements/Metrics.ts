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
    const usedAggregationExpression = usedAggregation?.expression(element.blockId, { sum: '' });
    const usedComparisonAggregationExpression = usedComparisonAggregation?.expression(element.comparisonBlockId, { sum: '' });

    const comparisonId = `${element.id}-comparison`

    programs.push(parseElementAsVariableAssignment(element.id, getExprRef(element.id), usedAggregationExpression ?? getExprRef(element.blockId)));
    programs.push(parseElementAsVariableAssignment(comparisonId, getExprRef(comparisonId), usedComparisonAggregationExpression ?? getExprRef(element.comparisonBlockId)));

    if (usedAggregationExpression != null && usedComparisonAggregationExpression != null) {
      const trendId = `${element.id}-trend`;

      programs.push(parseElementAsVariableAssignment(trendId, getExprRef(trendId), `trend([${usedAggregationExpression}, ${usedComparisonAggregationExpression}])`));
    }

    return programs.flat()
  }
};
