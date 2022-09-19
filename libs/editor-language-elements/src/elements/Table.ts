import {
  MyElement,
  ELEMENT_TABLE,
  TableElement,
  MyEditor,
} from '@decipad/editor-types';
import { Computer } from '@decipad/computer';
import { InteractiveLanguageElement } from '../types';
import { weakMapMemoizeInteractiveElementOutput } from '../utils/weakMapMemoizeInteractiveElementOutput';
import { getTableAstNodeFromTableElement } from '../utils/getTableAstNodeFromTableElement';
import { parseElementVariableAssignment } from '../utils/parseElementVariableAssignment';
import { statementToProgram } from '../utils/statementToProgram';

export const Table: InteractiveLanguageElement = {
  type: ELEMENT_TABLE,
  getParsedBlockFromElement: weakMapMemoizeInteractiveElementOutput(
    async (editor: MyEditor, computer: Computer, _element: MyElement) => {
      const element = _element as TableElement;
      const {
        id,
        name,
        expression,
        columnAssigns,
        parseErrors: tableParseErrors,
      } = await getTableAstNodeFromTableElement(editor, computer, element);

      const { program: tableProgram, parseErrors: otherTableParseErrors } =
        parseElementVariableAssignment(id, name, expression);

      const columnAssignPrograms = columnAssigns.map((columnAssign) => {
        return statementToProgram(
          columnAssign.blockId,
          columnAssign.column,
          columnAssign.parseErrors
        );
      });

      return [
        {
          program: tableProgram,
          parseErrors: [...tableParseErrors, ...otherTableParseErrors],
        },
        ...columnAssignPrograms,
      ];
    }
  ),
};
