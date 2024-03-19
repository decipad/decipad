import { Program, getExprRef } from '@decipad/remote-computer';
import { DataViewElement } from '@decipad/editor-types';
import { ganerateAssembledTableDef } from './generateAssembledTableDef';
import { generateRoundingsTableDef } from './generateRoundingsTableDef';
import { generateAggregationDefs } from './generateAggregationDefs';
import { generateTreeFormation } from './generateTreeFormation';

export const dataViewShadowValueAssign = (
  dataView: DataViewElement
): Program => {
  const assembledTableDef = ganerateAssembledTableDef(dataView);
  const roundingsTableDef = generateRoundingsTableDef(dataView);
  const [aggregationsTableDef, ...moreAggregationDefs] =
    generateAggregationDefs(dataView);

  const treeFormation = generateTreeFormation(
    dataView,
    getExprRef(assembledTableDef.id),
    getExprRef(roundingsTableDef.id),
    getExprRef(aggregationsTableDef.id)
  );

  return [
    assembledTableDef,
    roundingsTableDef,
    ...moreAggregationDefs,
    aggregationsTableDef,
    treeFormation,
  ];
};
