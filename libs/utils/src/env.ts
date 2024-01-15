//
// Route all env uses through this file.
// For now this makes it much easier to deal with .env variables
// across the project in a typesafe way.
// If also lets you mock them with Jest.
//

export const env = {
  ...import.meta.env,
} as const;
