import { fetchTable } from './page-utils/ManyTables';
import { setUp } from './page-utils/Pad';
import { createWorkspace } from './utils/create-workspace';
import { importNotebook } from './utils/import-notebook';
import startingACandleBusiness from './__fixtures__/starting-a-candle-business';

describe('important notebook examples', () => {
  let workspaceId: string;

  beforeAll(async () => {
    await setUp({
      createAndNavigateToNewPad: false,
    });
  });

  beforeAll(async () => {
    // create workspace
    workspaceId = await createWorkspace();
  });

  it('loads and computes the "starting a candle business notebook"', async () => {
    const notebookId = await importNotebook(
      workspaceId,
      JSON.stringify(startingACandleBusiness)
    );

    await page.goto(`/n/${notebookId}`);

    await page.waitForSelector('[contenteditable] h1');

    await page.waitForTimeout(1000);

    expect(await fetchTable('[id="ddTJXSKZzWh56A8NMCZmM"]'))
      .toMatchInlineSnapshot(`
      Object {
        "columnHeaders": Array [
          Object {
            "name": "Year",
          },
          Object {
            "name": "Units",
          },
          Object {
            "name": "Price",
          },
          Object {
            "name": "NetRevenue",
          },
        ],
        "name": "Revenue",
        "rows": Array [
          Object {
            "cells": Array [
              "2022",
              "1,000 units",
              "$25 per unit",
              "$25K",
            ],
          },
          Object {
            "cells": Array [
              "2023",
              "1,400 units",
              "$25 per unit",
              "$35K",
            ],
          },
          Object {
            "cells": Array [
              "2024",
              "1,960 units",
              "$25 per unit",
              "$49K",
            ],
          },
          Object {
            "cells": Array [
              "2025",
              "2,744 units",
              "$25 per unit",
              "$68.6K",
            ],
          },
          Object {
            "cells": Array [
              "2026",
              "3,841 units",
              "$25 per unit",
              "≈$96.03K",
            ],
          },
          Object {
            "cells": Array [
              "2027",
              "5,378 units",
              "$25 per unit",
              "≈$134.45K",
            ],
          },
        ],
      }
    `);

    expect(true).toBeTruthy();
  });
});
