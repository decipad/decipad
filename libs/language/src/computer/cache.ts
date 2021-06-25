import { makeContext as makeInferContext } from '../infer';
import { Realm } from '../interpreter';
import { parseDefName } from './utils';

export interface ICache {
  has: (defName: string) => boolean;
}

export class Cache implements ICache {
  interpreterRealm = new Realm();
  inferContext = makeInferContext();

  has(defName: string) {
    const [type, name] = parseDefName(defName);

    if (type === 'var') {
      return (
        this.interpreterRealm.stack.has(name) ||
        this.inferContext.stack.has(name)
      );
    } else {
      return (
        this.interpreterRealm.functions.has(name) ||
        this.inferContext.functionDefinitions.has(name)
      );
    }
  }
}

export class TestCache implements ICache {
  has = () => true;
}
