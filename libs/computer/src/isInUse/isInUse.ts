import { Computer } from '../computer/Computer';
import { getExprRef } from '../exprRefs';
import { Program } from '../types';
import { findSymbolsUsed } from '../utils';

export const isInUse = (
  computer: Computer,
  program: Program,
  ...blockIds: string[]
): boolean => {
  const varNames = new Set(
    blockIds.flatMap((id) => {
      const exprRef = getExprRef(id);
      const varName = computer.getSymbolDefinedInBlock(id);
      return [varName, exprRef];
    })
  );

  return program.some((p) => {
    const stat = p.block?.args.at(0);
    return stat
      ? findSymbolsUsed(stat).some((sym) => varNames.has(sym))
      : false;
  });
};
