const arc = require('@architect/functions');

(async () => {
  console.log('INZERTING TEST UISER');
  const tables = await arc.tables();

  const newUser = {
    id: 'test user id 1',
    name: 'Test User',
    last_login: Date.now(),
    avatar: null,
    email: 'test@decipad.com',
  };

  await tables.users.put(newUser);
})();
