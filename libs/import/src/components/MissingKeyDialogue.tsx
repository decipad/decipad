import { FC } from 'react';
import { ImportElementSource } from '@decipad/editor-types';

interface MissingKeyDialogueProps {
  provider: ImportElementSource;
}

export const MissingKeyDialogue: FC<MissingKeyDialogueProps> = ({
  provider,
}) => {
  return <span>dialogue {provider}</span>;
};
