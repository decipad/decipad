import { runTests } from './run-tests'

runTests({
  "time quantity": {
    source: " [ 1 year ]",
    ast: [{
      "type": "time-quantity",
      "args": [
        "years",
        {
          "n": 1,
          "location": 3,
          "length": 1
        }
      ],
      "start": {
        "char": 1,
        "line": 1,
        "column": 2
      },
      "end": {
        "char": 10,
        "line": 1,
        "column": 11
      }
    }
  ]}
})