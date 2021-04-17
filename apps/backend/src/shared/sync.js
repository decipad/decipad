const arc = require('@architect/functions')
const Automerge = require('automerge')

module.exports = async function sync(id, body) {
  const tables = await arc.tables()
  let doc = await tables.syncdoc.get({ id })
  if (!doc) {
    doc = {
      id,
      latest: body
    }
  } else {
    // merge
    const doc1 = Automerge.load(doc.latest)
    const doc2 = Automerge.load(body)
    const doc3 = Automerge.merge(doc2, doc1)
    doc.latest = Automerge.save(doc3)
  }
  await tables.syncdoc.put(doc)

  // Notify room

  const collabs = await tables.collabs.query({
    IndexName: 'room-index',
    KeyConditionExpression: 'room = :room',
    ExpressionAttributeValues: {
      ':room': id
    }
  })

  for (const collab of collabs.Items) {
    try {
      await arc.ws.send({
        id: collab.conn,
        payload: { topic: id }
      })
    } catch (err) {
      console.error(err)
    }
  }

  return { ok: true }
}
