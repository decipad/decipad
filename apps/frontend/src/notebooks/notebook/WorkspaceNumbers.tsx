import { decodeResultBuffer } from '@decipad/compute-backend-js';
import {
  DataTabWorkspaceResultElement,
  ELEMENT_DATA_TAB_WORKSPACE_RESULT,
} from '@decipad/editor-types';
import { formatResultPreview } from '@decipad/format';
import { WorkspaceNumber as GraphqlWorkspaceNumber } from '@decipad/graphql-client';
import { useNotebookWithIdState } from '@decipad/notebook-state';
import { EditorController } from '@decipad/notebook-tabs';
import { useResolved } from '@decipad/react-utils';
import { cssVar } from '@decipad/ui';
import { DATA_TAB_INDEX } from 'libs/notebook-tabs/src/constants';
import { nanoid } from 'nanoid';
import { FC, useMemo, useSyncExternalStore } from 'react';
import { WorkspaceNumbersWrapper } from './styles';
import { Add, Trash } from 'libs/ui/src/icons';
import { filter } from 'rxjs';
import { decodeResult, decoders } from '@decipad/remote-computer-codec';

type WorkspaceNumberProps = {
  controller: EditorController;

  id: string;
  name: string;
  formattedResult: string;
};

type WorkspaceNumbersProps = {
  controller: EditorController;
  workspaceNumbers: Array<GraphqlWorkspaceNumber>;
};

const WorkspaceNumber: FC<WorkspaceNumberProps> = ({
  controller,
  id,
  name,
  formattedResult,
}) => {
  const setWorkspaceNumber = useNotebookWithIdState((s) => () => {
    s.setWorkspaceNumber(id);
  });

  const isNumberInNotebook = useSyncExternalStore(
    (listener) => () => {
      const sub = controller.events
        .pipe(filter((e) => e.type === 'data-tab-change'))
        .subscribe(listener);

      return () => {
        sub.unsubscribe();
      };
    },
    () =>
      controller.children[DATA_TAB_INDEX].children
        .filter(
          (c): c is DataTabWorkspaceResultElement =>
            c.type === ELEMENT_DATA_TAB_WORKSPACE_RESULT
        )
        .some((c) => c.workspaceResultId === id)
  );

  const onUseNumber = (): void => {
    controller.apply({
      type: 'insert_node',
      node: {
        id: nanoid(),
        type: ELEMENT_DATA_TAB_WORKSPACE_RESULT,
        workspaceResultId: id,
        children: [{ text: '' }],
      } satisfies DataTabWorkspaceResultElement,
      path: [DATA_TAB_INDEX, 0],
    });
  };

  const onRemoveNumber = (): void => {
    const index = controller.children[DATA_TAB_INDEX].children
      .filter(
        (element): element is DataTabWorkspaceResultElement =>
          element.type === ELEMENT_DATA_TAB_WORKSPACE_RESULT
      )
      .findIndex((element) => element.workspaceResultId === id);

    controller.apply({
      type: 'remove_node',
      node: controller.children[DATA_TAB_INDEX].children[index],
      path: [DATA_TAB_INDEX, index],
    });
  };

  if (isNumberInNotebook) {
    return (
      <li
        style={{
          backgroundColor: cssVar('themeBackgroundDefault'),
        }}
        onClick={setWorkspaceNumber}
      >
        <span>{name}</span>
        <span>
          <span>{formattedResult}</span>
          <span onClick={onRemoveNumber}>
            <Trash />
          </span>
        </span>
      </li>
    );
  } else {
    return (
      <li onClick={setWorkspaceNumber}>
        <span>{name}</span>
        <span>
          <span>{formattedResult}</span>
          <span onClick={onUseNumber}>
            <Add />
          </span>
        </span>
      </li>
    );
  }
};

export const WorkspaceNumbers: FC<WorkspaceNumbersProps> = ({
  controller,
  workspaceNumbers,
}) => {
  const encodingToFormattedString = (encoding: string): Promise<string> => {
    const buffer = Buffer.from(encoding, 'base64');
    const dataView = new DataView(buffer.buffer);
    return decodeResult(dataView, 0, decoders).then(([res]) =>
      formatResultPreview(res)
    );
  };

  const toJsx = useResolved(
    useMemo(() => {
      return Promise.all(
        workspaceNumbers.map(async (workspaceNumber) => {
          return [
            workspaceNumber.id,
            workspaceNumber.name,
            await encodingToFormattedString(workspaceNumber.encoding),
          ] as const;
        })
      );
    }, [workspaceNumbers])
  );

  if (toJsx == null) {
    return null;
  }

  return (
    <WorkspaceNumbersWrapper>
      <p>Workspace Numbers</p>
      <ul>
        {toJsx.map(([id, name, preview]) => (
          <WorkspaceNumber
            key={id}
            id={id}
            name={name}
            formattedResult={preview}
            controller={controller}
          />
        ))}
      </ul>
    </WorkspaceNumbersWrapper>
  );
};

