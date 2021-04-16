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
    doc.latest = Automerge.save(Automerge.merge(doc.latest, body))
  }
  await tables.syncdoc.put(doc)
  return { ok: true }
}