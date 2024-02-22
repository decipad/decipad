import tables from '@decipad/tables';
import { AnonUserWithSecret } from '@decipad/backendtypes';
import { nanoid } from 'nanoid';
import { createAnonUsername } from '@decipad/utils';
import { AnonUserInput, isFlagEnabled } from './create';

export async function create({
  padId,
}: AnonUserInput): Promise<AnonUserWithSecret> {
  if (!isFlagEnabled('')) const data = await tables();

  const newAnonUser = {
    id: nanoid(),
    secret: nanoid(),
    name: createAnonUsername(),
    pad_id: padId,
  };

  await data.anonusers.create(newAnonUser);

  return newAnonUser;
}
