import {
  AnyElement,
  LiveConnectionElement,
  ELEMENT_LIVE_CONNECTION,
  MyValue,
} from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { InjectableExternalData, Result } from '@decipad/computer';
import { BehaviorSubject, SubscriptionLike } from 'rxjs';
import { getNodeString } from '@udecode/plate';
import { Observe } from '../types';
import { resultToInjectableExternalData } from '../utils/resultToInjectableExternalData';

type LiveConnectionElementWithConnections = LiveConnectionElement & {
  results?: {
    subject: BehaviorSubject<Result.Result | undefined>;
    subscription: SubscriptionLike;
  };
};

type Connections = Map<string, LiveConnectionElementWithConnections>;

const isLiveConnection = (block: AnyElement): boolean => {
  return block.type === ELEMENT_LIVE_CONNECTION;
};

const diffAndProcessNew = async (
  oldConnections: Connections,
  newConnections: Connections,
  observeExternal: Observe
): Promise<Connections> => {
  const newConnectionsResult = new Map(oldConnections);
  const connectionsToAdd = Array.from(newConnections.entries()).filter(
    ([key]) => !oldConnections.has(key)
  );
  for (const [key, conn] of connectionsToAdd) {
    const subject = new BehaviorSubject<Result.Result | undefined>(undefined);
    const subscription = await observeExternal({
      params: {
        url: conn.url,
        source: conn.source,
        useFirstRowAsHeader: conn.isFirstRowHeaderRow,
        columnTypeCoercions: conn.columnTypeCoercions,
      },
      notify: (result) => subject.next(result),
    });
    if (subscription) {
      newConnectionsResult.set(key, {
        ...conn,
        results: {
          subject,
          subscription,
        },
      });
    }
  }

  return newConnectionsResult;
};

const diffAndUnsubscribeOld = (
  oldConnections: Connections,
  newConnections: Connections
): void => {
  const old = Array.from(oldConnections.entries()).filter(
    ([key]) => !newConnections.has(key)
  );

  for (const [, sub] of old) {
    sub.results?.subscription.unsubscribe();
  }
};

const diffAndProcess = async (
  oldConnections: Connections,
  newConnections: Connections,
  observeExternal: Observe
): Promise<Connections> => {
  const connections = await diffAndProcessNew(
    oldConnections,
    newConnections,
    observeExternal
  );

  diffAndUnsubscribeOld(oldConnections, newConnections);

  return connections;
};

interface LiveConnections {
  update: (value: MyValue) => Promise<void>;
  destroy: () => void;
  getExternalData: () => Map<string, InjectableExternalData>;
}

export const liveConnections = (observe: Observe): LiveConnections => {
  let connections: Connections = new Map();

  const update = async (value: MyValue) => {
    const newLiveConnections = value
      .filter(isLiveConnection)
      .reduce<Connections>((connectionsAcc, elem: AnyElement) => {
        assertElementType(elem, ELEMENT_LIVE_CONNECTION);
        connectionsAcc.set(getNodeString(elem.children[0]), elem);
        return connectionsAcc;
      }, new Map());

    connections = await diffAndProcess(
      connections,
      newLiveConnections,
      observe
    );
  };

  const getExternalData = () => {
    return Array.from(connections.entries()).reduce<
      Map<string, InjectableExternalData>
    >((extData, [key, conn]) => {
      const result = conn.results?.subject.getValue();
      if (result) {
        extData.set(key, resultToInjectableExternalData(result));
      }
      return extData;
    }, new Map());
  };

  const destroy = () => {
    for (const { results } of connections.values()) {
      results?.subscription.unsubscribe();
    }
  };

  return { update, getExternalData, destroy };
};
