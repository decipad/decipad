import tables from '@decipad/tables';
import { AnonUserWithSecret } from '@decipad/backendtypes';
import { nanoid } from 'nanoid';
import { createAnonUsername } from '@decipad/utils';

type AnonUserInput = {
  padId: string;
};

export async function create({
  padId,
}: AnonUserInput): Promise<AnonUserWithSecret> {
  const data = await tables();

  const newAnonUser = {
    id: nanoid(),
    secret: nanoid(),
    name: createAnonUsername(),
    pad_id: padId,
    createdAt: new Date().getTime(),
  };

  await data.anonusers.create(newAnonUser);

  return newAnonUser;
}
