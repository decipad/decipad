module.exports = {
  client: {
    service: {
      name: 'deci',
      localSchemaFile: './schema.graphql'
    },
    includes: ['./apps/backend/src/shared/graphql/**/*.js']
  }
}