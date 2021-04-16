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
    console.log('LATEST IS', JSON.parse(JSON.stringify(doc3)))
    doc.latest = Automerge.save(doc3)
  }
  await tables.syncdoc.put(doc)
  return { ok: true }
}