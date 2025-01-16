import { blockAlignment, NewElementLine } from '@decipad/ui';
import { FC } from 'react';

type AddNewLineProps = {
  blockKind: keyof typeof blockAlignment;
}

// why is this so jank?
//
// Content editable will make the cursor appear on the top level of the slate editor,
// and therefore will let the user just click things.
//
// No good. But setting height to 0 is somewhat better I guess.
export const AddNewLine: FC<AddNewLineProps> = ({ blockKind }) => {
  return (
    <NewElementLine blockKind={blockKind} onAdd={() => { }} />
  );
};
