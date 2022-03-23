#!/usr/bin/env node

import fetch from 'isomorphic-fetch';

process.on('unhandledRejection', (err) => {
  console.error(err);
  process.exit(1);
});

(async () => {
  const url = `https://discord.com/api/v8/applications/${process.env.DISCORD_APP_ID_DECIPAD_LANGUAGE}/commands`;

  const commands = [
    {
      name: 'calculation',
      type: 1,
      application_id: process.env.DISCORD_APP_ID_DECIPAD_LANGUAGE,
      description: 'Play with Decipad Language on Discord',
      options: [
        {
          name: 'code',
          description: 'computed decipad language',
          required: true,
          type: 3,
        },
      ],
    },
  ];

  // For authorization, you can use either your bot token
  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bot ${process.env.DISCORD_BOT_TOKEN_DECIPAD_LANGUAGE}`,
  };

  const response = await fetch(url, {
    method: 'PUT',
    body: JSON.stringify(commands),
    headers,
  });

  if (!response.ok) {
    throw new Error(
      'Response from discord while deploying a command was not ok:' +
        (await response.text())
    );
  }

  console.log(await response.json());
})();
