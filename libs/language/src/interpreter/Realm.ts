import type { Value } from '../value';
import type { AST, ExternalDataMap, Context } from '..';
import { Stack } from '../stack';
import { getDefined } from '../utils';

// The name "realm" comes from V8.
// It's passed around during interpretation and
// contains a stack of variables and a map of
// function names to AST.FunctionDefinition.
export class Realm {
  stack = new Stack<Value>();
  functions = new Map<string, AST.FunctionDefinition>();
  previousValue: Value | null = null;
  inferContext: Context;
  previousStatementValue?: Value;
  /** Attach this callback to tell evaluate() when to yield control */
  getThreadYield?: () => Promise<void> | undefined;

  get externalData() {
    return this.inferContext.externalData;
  }
  set externalData(value: ExternalDataMap) {
    this.inferContext.externalData = value;
  }

  maybeGetTypeAt(node: AST.Node) {
    return this.inferContext.nodeTypes.get(node);
  }

  getTypeAt(node: AST.Node) {
    return getDefined(
      this.maybeGetTypeAt(node),
      `Could not find type for ${node.type}`
    );
  }

  constructor(context: Context, waitForIdleToCompute = false) {
    this.inferContext = context;

    if (waitForIdleToCompute && typeof requestIdleCallback === 'function') {
      let lastYield = 0;
      this.getThreadYield = () => {
        if (lastYield === 0) lastYield = Date.now();
        if (Date.now() > lastYield + 50) {
          // Yield until the thread is less busy
          return new Promise<void>((resolve) => {
            requestIdleCallback(
              () => {
                lastYield = Date.now();
                resolve();
              },
              { timeout: 50 }
            );
          });
        }
        return undefined;
      };
    }
  }
}
