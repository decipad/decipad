import { lenientZip as zip } from '@decipad/utils';
import { ElementHandle } from 'playwright';
import { keyPress } from './Pad';
import { parseHTML, SimpleNode, simplifyHTML } from '../utils/html';

type Result = string | SimpleNode | null;

interface CalculationBlockLine {
  code: string | null;
  result: Result;
}

interface CalculationBlock {
  lines: CalculationBlockLine[];
  result: Result;
}

export async function createCalculationBlock(decilang: string) {
  await page.keyboard.type('/calc');
  await keyPress('Tab');
  await keyPress('Enter');
  await page.keyboard.type(decilang);
}

async function fetchResult(handle: ElementHandle): Promise<SimpleNode | null> {
  const nodes = await parseHTML(await handle.innerHTML());
  if (nodes.length === 1) {
    return simplifyHTML(nodes[0]);
  }
  if (nodes.length === 0) {
    return null;
  }
  throw new Error(`fetch result: extracted ${nodes.length}. Expected 0 or 1.`);
}

async function fetchCodeLineAndResult(
  handles: [ElementHandle | undefined, ElementHandle | undefined]
): Promise<CalculationBlockLine> {
  const [codeLineHandle, lineResultHandle] = handles;
  return {
    code: (await codeLineHandle?.textContent()) ?? null,
    result: (await lineResultHandle?.textContent()) ?? null,
  };
}

async function fetchCalculationBlock(
  codeBlockHandle: ElementHandle
): Promise<CalculationBlock> {
  const codeLines = await codeBlockHandle.$$('code');
  const results = await codeBlockHandle.$$('output');
  const finalResult = results[results.length - 1];
  const codeLineResults = results.slice(0, results.length - 1);
  const codeLineAndResult = zip(codeLines, codeLineResults);
  return {
    lines: await Promise.all(codeLineAndResult.map(fetchCodeLineAndResult)),
    result: await fetchResult(finalResult),
  };
}

export async function getCalculationBlocks(): Promise<CalculationBlock[]> {
  // we're waiting because results take some time to show up.
  await page.waitForTimeout(500);

  const calculationBlocks = await page.$$('[contenteditable] section');
  return Promise.all(calculationBlocks.map(fetchCalculationBlock));
}
