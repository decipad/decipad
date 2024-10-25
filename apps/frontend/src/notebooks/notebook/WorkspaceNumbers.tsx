import { decodeResultBuffer } from '@decipad/compute-backend-js';
import {
  DataTabWorkspaceResultElement,
  ELEMENT_DATA_TAB_WORKSPACE_RESULT,
} from '@decipad/editor-types';
import { formatResultPreview } from '@decipad/format';
import { WorkspaceNumber } from '@decipad/graphql-client';
import { useNotebookWithIdState } from '@decipad/notebook-state';
import { EditorController } from '@decipad/notebook-tabs';
import { useResolved } from '@decipad/react-utils';
import { Button, cssVar } from '@decipad/ui';
import { assert } from '@decipad/utils';
import { DATA_TAB_INDEX } from 'libs/notebook-tabs/src/constants';
import { nanoid } from 'nanoid';
import { FC, useMemo } from 'react';
import { WorkspaceNumbersWrapper } from './styles';
import { Add, Trash } from 'libs/ui/src/icons';

type WorkspaceNumbersProps = {
  controller: EditorController;
  workspaceNumbers: Array<WorkspaceNumber>;
};

export const WorkspaceNumbers: FC<WorkspaceNumbersProps> = ({
  controller,
  workspaceNumbers,
}) => {
  const encodingToFormattedString = (encoding: string): Promise<string> => {
    const buffer = Buffer.from(encoding, 'base64');
    const bytes = new Uint8Array(buffer.buffer);

    return decodeResultBuffer(bytes).then((res) => formatResultPreview(res));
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

  const isNumberInNotebook = (workspaceNumberId: string): boolean => {
    return controller.children[DATA_TAB_INDEX].children
      .filter(
        (c): c is DataTabWorkspaceResultElement =>
          c.type === ELEMENT_DATA_TAB_WORKSPACE_RESULT
      )
      .some((c) => c.workspaceResultId === workspaceNumberId);
  };

  const setWorkspaceNumber = useNotebookWithIdState(
    (s) => s.setWorkspaceNumber
  );

  const onUseNumber = (workspaceNumberId: string): void => {
    const number = workspaceNumbers.find(
      (number) => number.id === workspaceNumberId
    );
    assert(number != null);

    controller.apply({
      type: 'insert_node',
      node: {
        id: nanoid(),
        type: ELEMENT_DATA_TAB_WORKSPACE_RESULT,
        workspaceResultId: number.id,
        children: [{ text: '' }],
      } satisfies DataTabWorkspaceResultElement,
      path: [DATA_TAB_INDEX, 0],
    });
  };

  const onRemoveNumber = (workspaceNumberId: string): void => {
    const index = controller.children[DATA_TAB_INDEX].children
      .filter(
        (element): element is DataTabWorkspaceResultElement =>
          element.type === ELEMENT_DATA_TAB_WORKSPACE_RESULT
      )
      .findIndex((element) => element.workspaceResultId === workspaceNumberId);

    controller.apply({
      type: 'remove_node',
      node: controller.children[DATA_TAB_INDEX].children[index],
      path: [DATA_TAB_INDEX, index],
    });
  };

  if (toJsx == null) {
    return null;
  }

  return (
    <WorkspaceNumbersWrapper>
      <p>Workspace Numbers</p>
      <ul>
        {toJsx.map(([id, name, preview]) => (
          <li
            key={id}
            style={{
              backgroundColor: isNumberInNotebook(id)
                ? cssVar('themeBackgroundDefault')
                : 'unset',
            }}
            onClick={
              isNumberInNotebook(id) ? () => setWorkspaceNumber(id) : undefined
            }
          >
            <span>{name}</span>
            <span>
              <span>{preview}</span>
              <span
                onClick={() =>
                  isNumberInNotebook(id) ? onUseNumber(id) : onRemoveNumber(id)
                }
              >
                {isNumberInNotebook(id) ? <Trash /> : <Add />}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </WorkspaceNumbersWrapper>
  );
};

