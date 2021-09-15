import { Path } from 'slate';

export function toSlatePath(path: (string | number)[]): Path {
  const resultPath: Path = [];
  for (const e of path) {
    if (typeof e === 'number') {
      resultPath.push(e);
    }
  }
  return resultPath;
}
