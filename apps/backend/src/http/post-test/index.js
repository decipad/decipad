const { producer } = require('@architect/shared/kafka')

exports.handler = async (event) => {
  const p = await producer()
  await p.send({
    topic: 'topic1',
    messages: [
      {
        key: 'abc',
        value: 'def'
      },
      {
        key: 'ghi',
        value: 'jkl'
      }
    ]
  })
}
