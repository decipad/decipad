import { AST, InjectableExternalData } from '.';
import { inferBlock, makeContext } from './infer';
import { Realm, run } from './interpreter';
import { parseBlock } from './parser';
import { validateResult } from './result';
import { AnyMapping, isExpression } from './utils';

export const parseOneBlock = (source: string): AST.Block => {
  const parsed = parseBlock({ id: 'block-id', source });

  if (parsed.errors.length > 0) {
    throw new TypeError(parsed.errors[0].message);
  }

  return parsed.solutions[0];
};

export const parseOneExpression = (source: string): AST.Expression => {
  const parsed = parseOneBlock(source).args[0];

  if (!parsed || !isExpression(parsed)) {
    throw new TypeError('Not an expression');
  }

  return parsed;
};

export const runAST = async (
  block: AST.Block,
  { externalData }: { externalData?: AnyMapping<InjectableExternalData> } = {}
) => {
  const ctx = makeContext({ externalData });

  const type = await inferBlock(block, ctx);

  const erroredType = type.errorCause != null ? type : null;
  if (erroredType) {
    throw new TypeError(type.errorCause?.message || 'Type error');
  }

  const [value] = await run([block], [0], new Realm(ctx));

  validateResult(type, value);

  return { type, value };
};

export const runCode = async (
  source: string,
  { externalData }: { externalData?: AnyMapping<InjectableExternalData> } = {}
) => {
  const block = parseOneBlock(source);
  return runAST(block, { externalData });
};
