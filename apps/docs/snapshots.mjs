import fs from 'fs';
import glob from 'glob';
import { join as pathJoin } from 'path';
import { remark } from 'remark';
import remarkMdx from 'remark-mdx';
import remarkGfm from 'remark-gfm';
import remarkFrontmatter from 'remark-frontmatter';
import { spawnSync } from 'child_process';
import { diffLines } from 'diff';
import chalk from 'chalk';

const docsDir = new URL('.', import.meta.url).pathname;

const snapshotSeparator = '\n==> ';
const commitMode =
  process.argv.includes('--commit') || process.argv.includes('--commit=true');

let failures = 0;

// HACK: This function is equivalent to `return await runCode(source)`
// But I can't import the language and I've already spent hours trying.
const runCode = (source) => {
  const { stdout, stderr, error } = spawnSync('babel-node', [
    '--extensions=.js,.jsx,.ts,.tsx',
    pathJoin(docsDir, '../../libs/language/src/evaluate.ts'),
    source,
  ]);

  if (stderr.length) {
    console.error('STDERR: ' + stderr);
  }

  if (error) {
    throw error;
  } else {
    return (stdout + '').trim();
  }
};

const snapshotTestingPlugin =
  (fileName) =>
  () =>
  async ({ children: topLevelNodes }) => {
    for (const node of topLevelNodes) {
      const { type, lang, meta, value } = node;
      if (type === 'code' && lang === 'deci' && meta === 'live') {
        /** @type string */
        let [code, snapshot] = value.split(snapshotSeparator);

        const actualValue = await runCode(code);

        if (snapshot != null && snapshot !== actualValue) {
          failures++;
          console.error('--\ndifferent result in ' + fileName);

          diffLines(snapshot, actualValue).forEach((part) => {
            const color = part.added
              ? chalk.green
              : part.removed
              ? chalk.red
              : (x) => x;

            const lines = part.value.split('\n').map((line) => {
              const sign = part.added ? '+ ' : part.removed ? '- ' : '  ';

              return color(sign + line);
            });

            console.error(lines.join('\n'));
          });
        }

        node.value = code + snapshotSeparator + actualValue;
      }
    }
  };

async function testOneFile(fileName, relativeFileName) {
  const theTests = fs.readFileSync(fileName, { encoding: 'utf-8' });

  const file = await remark()
    .use(remarkMdx)
    .use(remarkGfm)
    .use(remarkFrontmatter)
    .use(snapshotTestingPlugin(relativeFileName))
    .process(theTests);

  if (commitMode) {
    const newContents = file.toString();
    fs.writeFileSync(fileName, newContents);
  }
}

async function runDocTests() {
  for (const file of glob.sync('docs/**/*.md', { cwd: docsDir })) {
    await testOneFile(pathJoin(docsDir, file), file);
  }

  if (failures > 0 && !commitMode) {
    console.error('There are failed doctests');
    process.exit(1);
  }
}

runDocTests().catch((e) => {
  console.error(e);
  process.exit(1);
});
