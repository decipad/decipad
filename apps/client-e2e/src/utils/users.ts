import Fakerator from 'fakerator';
import { users } from '@decipad/services';
import { UserInput } from '@decipad/backendtypes';

const fake = Fakerator();

export async function newRandomUser() {
  const userInput: UserInput = {
    name: fake.names.name(),
    email: fake.internet.email(),
    image: fake.internet.avatar(),
  };

  return await users.create(userInput);
}