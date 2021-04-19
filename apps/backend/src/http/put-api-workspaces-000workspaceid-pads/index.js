const handle = require('@architect/shared/handle')
const sync = require('@architect/shared/sync')
const uri = require('@architect/shared/uri')

exports.handler = handle(async (event) => {
  const id = uri('workspaces', event.pathParameters.workspaceid, 'pads')
  let body
  if (event.isBase64Encoded) {
    body = Buffer.from(event.body, 'base64').toString()
  } else {
    body = event.body
  }
  return sync(id, body)
})