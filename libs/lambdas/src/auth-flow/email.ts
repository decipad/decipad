import { Account } from 'next-auth';
import { UserInput, UserWithSecret } from '@decipad/backendtypes';
import tables from '@decipad/tables';
import {
  create as createUser,
  maybeEnrich as maybeEnrichUser,
} from '@decipad/services/users';
import { isAllowedToLogIn } from './is-allowed';

export async function signInEmail(user: UserWithSecret, account: Account) {
  console.log('signInEmail', user, account);
  const { email } = user;
  if (!email || !(await isAllowedToLogIn(email))) {
    return false;
  }
  console.log('--A');

  let existingUser;
  const data = await tables();
  const userKeyId = `email:${email}`;
  console.log('userKeyId:', userKeyId);
  const userKey = await data.userkeys.get({ id: userKeyId });
  console.log('--B');

  if (userKey) {
    console.log('-- userKey:', userKey);
    existingUser = await data.users.get({ id: userKey.user_id });
  }
  if (existingUser) {
    console.log('--C');
    const userInput: Partial<UserInput> = {
      email: account.userId,
    };
    console.log('--D');
    if (!existingUser.name) {
      userInput.name = userInput.email as string | undefined;
    }
    console.log('--E');
    existingUser = await maybeEnrichUser(existingUser, userInput);
    console.log('--F');
  } else {
    // If the user does not exist, we just create a new one.
    // In the future, we might want to redirect the user
    // to a registration page by defining next-auth options.pages.newUser.

    existingUser = (
      await createUser({
        name: account.userId,
        email: account.userId,
        provider: account.provider,
      })
    ).user;
  }
  console.log('--D');

  user.accessToken = existingUser.secret;

  return true;
}
