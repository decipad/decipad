import {
  ConcreteIntegrationProps,
  ConnectionProps,
  UseConcreteIntegrationReturn,
} from './types';
import { TExecution } from '@decipad/interfaces';
import { useNotebookMetaData, useResourceUsage } from '@decipad/react-contexts';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useNotebookRoute } from '@decipad/routing';
import { useClientEvents } from '@decipad/client-events';
import { useComputer } from '@decipad/editor-hooks';
import { nanoid } from 'nanoid';
import { getExprRef } from '@decipad/computer';
import { useRunner } from '../runners';
import { useCreateIntegration } from '../hooks';
import type { TypeObject } from 'libs/editor-types/src/integrations';
import {
  pushDeleteExternalData,
  pushResultNameChange,
} from '@decipad/computer-utils';
import { useToast } from '@decipad/toast';
import { ImportElementSource, IntegrationTypes } from '@decipad/editor-types';

const fromImportElementSource = (
  src: ImportElementSource
): IntegrationTypes.IntegrationBlock['integrationType']['type'] => {
  switch (src) {
    case 'csv':
      return 'csv';
    case 'mysql':
      return 'mysql';
    case 'gsheets':
      return 'gsheets';
    case 'notion':
      return 'notion';
    case 'codeconnection':
      return 'codeconnection';
    default:
      throw new Error('NOT IMPLEMENTED');
  }
};

export const useConcreteIntegration = (
  props: ConcreteIntegrationProps
): UseConcreteIntegrationReturn => {
  const { type, workspaceId, connectionType, existingDataset, onReset } = props;
  const setSidebar = useNotebookMetaData((s) => s.setSidebar);
  const { queries } = useResourceUsage();
  const [info, onExecute] = useState<Array<TExecution>>([]);

  const { notebookId } = useNotebookRoute();

  const track = useClientEvents();

  useEffect(() => {
    track({
      segmentEvent: {
        type: 'action',
        action: 'Notebook Integrations Modal Viewed',
        props: {
          integration_type: connectionType as any,
          analytics_source: 'backend',
        },
      },
    });
  }, [connectionType, track]);

  const [externalData, setExternalData] =
    useState<ConnectionProps['externalData']>(undefined);

  const [stage, setStage] = useState<ConnectionProps['stage']>(
    props.type === 'create' && existingDataset == null ? 'connect' : 'map'
  );

  const [extraOptions, setExtraOptions] = useState<
    ConcreteIntegrationProps['extraOptions']
  >(props.extraOptions);

  const computer = useComputer();

  const [blockId] = useState(nanoid());
  const [varName, setVarName] = useState(() => {
    if (props.type === 'create') {
      return computer.getAvailableIdentifier('Table', 1, true);
    }

    // Return random varname because it doesnt actually matter. It's just for editing
    // Cursed. But expr_ref's are ignored by the number catalogue.
    return getExprRef(nanoid());
  });

  const [columnTypes, setColumnTypes] = useState(() => {
    if (props.integrationBlock == null) {
      return {};
    }
    return props.integrationBlock.typeMappings;
  });
  const [nameLookup, setNameLookup] = useState<
    Record<string, string | undefined>
  >(() => {
    if (props.integrationBlock == null) {
      return {};
    }
    return Object.fromEntries(
      Object.entries(props.integrationBlock.typeMappings)
        .filter(([_, v]) => v?.desiredName != null)
        .map(([k, v]) => [v!.desiredName, k])
    );
  });

  const [integration, setIntegration] = useState<
    Partial<IntegrationTypes.IntegrationBlock>
  >(() => (props.type === 'create' ? {} : props.integrationBlock));
  console.log({
    varName,
    integration,
    columnTypes,
    connectionType: props.connectionType,
  });
  const runner = useRunner({
    notebookId,
    computer,
    id: blockId,
    integration,
    integrationType:
      props.type === 'create'
        ? fromImportElementSource(props.connectionType)
        : undefined,
    types: columnTypes,
  });

  const onCreateIntegration = useCreateIntegration(runner, props);

  const toast = useToast();
  const run = useCallback(() => {
    if (queries.hasReachedLimit) return;

    onExecute([]);
    onExecute((v) => [...v, { status: 'run' }]);

    const types =
      props.type === 'edit'
        ? Object.fromEntries(
            Object.entries(columnTypes).map(([k, v]) => [
              k,
              { ...v, isHidden: undefined },
            ])
          )
        : columnTypes;

    console.error({ types });
    runner
      .import(varName, types)
      .then(() => {
        onExecute((v) => [...v, { status: 'success', ok: true }]);
        toast.success('Integration loaded successfully!');
      })
      .catch((err) => {
        console.error('error importing:', err);
        onExecute((v) => [...v, { status: 'error', err: err.message }]);
        toast.error('Error importing integration!');
      });
  }, [queries, runner, toast, columnTypes]);

  //
  // If we are creating an integration and the user decides to
  // add it to the notebook. We don't want to clean up the computer result,
  // as this would lead to a double import.
  //
  const shouldDelete = useRef(true);

  useEffect(() => {
    return () => {
      if (!shouldDelete.current) {
        return;
      }

      pushDeleteExternalData(computer, blockId, nameLookup);
      computer.releaseExternalData(blockId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onBack = () => {
    if (type === 'create') {
      if (stage === 'map' && existingDataset == null) {
        setStage('connect');
      } else {
        onReset();
      }
    } else {
      throw new Error('Unreachable');
    }
  };

  const onContinue = () => {
    if (
      type === 'create' &&
      stage === 'connect' &&
      existingDataset == null &&
      connectionType !== 'mysql' &&
      connectionType !== 'codeconnection'
    ) {
      setStage('map');
    } else {
      shouldDelete.current = false;

      onCreateIntegration(connectionProps);
    }
  };

  const setColumnType = useCallback(
    (
      curColName: string,
      columnType:
        | Partial<TypeObject>
        | ((existing: TypeObject) => Partial<TypeObject>)
    ) => {
      const id = nameLookup[curColName] ?? curColName;
      const existing = columnTypes[id];
      const newType =
        typeof columnType === 'function' ? columnType(existing) : columnType;

      // we are renaming
      if (newType?.desiredName != undefined) {
        const desiredName = newType.desiredName;
        setNameLookup({ ...nameLookup, [desiredName]: id });
        pushResultNameChange(computer, runner.id, desiredName, {
          type: 'column',
          originalColumnName: id,
          tableId: blockId,
          tableName: varName,
        });
      }

      if (!existing) {
        setColumnTypes({ ...columnTypes, [id]: newType });
        return id;
      }
      setColumnTypes({
        ...columnTypes,
        [id]: { ...existing, ...newType },
      });
      return id;
    },
    [columnTypes, nameLookup]
  );
  const connectionProps: ConnectionProps = {
    id: blockId,
    workspaceId,
    notebookId,

    connectionType,
    columnTypes,
    setColumnTypes,
    setColumnType,

    type,
    runner,
    onRun: run,

    externalData,
    setExternalData,

    stage,

    varName,

    info,
    onExecute,
    onChangeVarName: async (newName: string) => {
      await pushResultNameChange(computer, blockId, newName, {
        type: 'table',
        columnNameToIds: nameLookup,
        columnsToHide: Object.entries(columnTypes)
          .filter(([, v]) => v?.isHidden)
          .map(([k]) => k),
      });

      setVarName(newName);
    },

    onChangeColumnName(currentColumnName, desiredColumnName) {
      const desiredName = desiredColumnName.replaceAll(/[^A-z0-9_-]/g, '');
      setColumnType(currentColumnName, { desiredName });
    },

    onToggleHideColumn(columnName) {
      setColumnType(columnName, (col) => ({
        isHidden: !(col?.isHidden ?? false),
      }));
    },

    setOptions(options) {
      setIntegration((orig) => (orig && { ...orig, ...options }) ?? options);
    },

    extraOptions,
    setExtraOptions,
  };

  return {
    stage,
    onClose: () => {
      setSidebar({ type: 'integrations' });
    },
    connectionProps,
    onContinue,
    onBack,
  };
};
