const handle = require('@architect/shared/handle')
const sync = require('@architect/shared/sync')
const uri = require('@architect/shared/uri')

exports.handler = handle(async (event) => {
  const id = uri('workspaces', event.params.workspaceid)
  return sync(id, event.body)
})