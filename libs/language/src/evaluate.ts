import { stringifyResult } from './repl';
import { runCode } from '.';

runCode(process.argv[2])
  .then((result) => {
    console.log(stringifyResult(result.value, result.type, (x) => x));
  })
  .catch((error) => {
    if (error instanceof TypeError) {
      console.log(error.message);
    } else {
      console.error(error);
      process.exitCode = 1;
    }
  });
