import { makeContext as makeInferContext } from '../infer';
import { Realm } from '../interpreter';
import { parseDefName } from './utils';

export interface IComputationRealm {
  interpreterRealm: Realm;
  inferContext: ReturnType<typeof makeInferContext>;
  has: (defName: string) => boolean;
  delete: (defName: string) => void;
}

export class ComputationRealm implements IComputationRealm {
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

  delete(defName: string) {
    const [type, name] = parseDefName(defName);

    if (type === 'var') {
      this.interpreterRealm.stack.delete(name);
      this.inferContext.stack.delete(name);
    } else {
      this.interpreterRealm.functions.delete(name);
      this.inferContext.functionDefinitions.delete(name);
    }
  }
}

export class TestComputationRealm implements IComputationRealm {
  interpreterRealm = new Realm();
  inferContext = makeInferContext();
  has = () => true;
  delete = () => {};
}
