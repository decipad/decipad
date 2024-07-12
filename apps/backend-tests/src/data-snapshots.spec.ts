/* eslint-env jest */

// existing sequential tests very granular
/* eslint-disable jest/expect-expect */
import { describe, it, expect } from 'vitest';
import { testWithSandbox as test } from '@decipad/backend-test-sandbox';
import * as DataSnapshots from '../../../libs/services/src/external-data/external-data-snapshots';

describe.sequential('Data Snapshots', () => {
  test('Data Snapshots', () => {
    const EXTERNAL_DATA_1 = 'external-data-1';
    const URL_1 = 'some-url-1';
    const URL_2 = 'some-url-2';

    it('Can save and retrieve one snapshot', async () => {
      await DataSnapshots.saveData(EXTERNAL_DATA_1, URL_1, Buffer.from('abc'));

      const data = await DataSnapshots.getLatestExternalDataSnapshot(
        EXTERNAL_DATA_1,
        URL_1
      );

      expect(data).toBeDefined();
      expect(data!.toString()).toBe('abc');
    });

    it('Updates latest snapshot', async () => {
      await DataSnapshots.saveData(EXTERNAL_DATA_1, URL_1, Buffer.from('def'));

      const data = await DataSnapshots.getLatestExternalDataSnapshot(
        EXTERNAL_DATA_1,
        URL_1
      );

      expect(data).toBeDefined();
      expect(data!.toString()).toBe('def');
    });

    it('Retrieves all the snapshots avaialble', async () => {
      const data = await DataSnapshots.getAllExternalDataSnapshots(
        EXTERNAL_DATA_1,
        URL_1
      );

      expect(data).toHaveLength(2);

      expect(data).toMatchObject([Buffer.from('def'), Buffer.from('abc')]);
      expect(data).not.toMatchObject([Buffer.from('abc'), Buffer.from('def')]);
    });

    it('Only keeps 5 snapshots', async () => {
      await DataSnapshots.saveData(EXTERNAL_DATA_1, URL_1, Buffer.from('1'));
      await DataSnapshots.saveData(EXTERNAL_DATA_1, URL_1, Buffer.from('2'));
      await DataSnapshots.saveData(EXTERNAL_DATA_1, URL_1, Buffer.from('3'));
      await DataSnapshots.saveData(EXTERNAL_DATA_1, URL_1, Buffer.from('4'));
      await DataSnapshots.saveData(EXTERNAL_DATA_1, URL_1, Buffer.from('5'));

      const data = await DataSnapshots.getAllExternalDataSnapshots(
        EXTERNAL_DATA_1,
        URL_1
      );

      expect(data).toHaveLength(5);

      expect(data).toMatchObject([
        Buffer.from('5'),
        Buffer.from('4'),
        Buffer.from('3'),
        Buffer.from('2'),
        Buffer.from('1'),
      ]);
    });

    it('Different URL with same external data has different snapshots', async () => {
      const emptyData = await DataSnapshots.getAllExternalDataSnapshots(
        EXTERNAL_DATA_1,
        URL_2
      );

      expect(emptyData).toHaveLength(0);
    });

    it('Can delete all snapshots for single external data', async () => {
      await DataSnapshots.deleteAllExternalDataSnapshots(EXTERNAL_DATA_1);

      const dataUrl1 = await DataSnapshots.getAllExternalDataSnapshots(
        EXTERNAL_DATA_1,
        URL_1
      );
      const dataUrl2 = await DataSnapshots.getAllExternalDataSnapshots(
        EXTERNAL_DATA_1,
        URL_2
      );

      expect(dataUrl1).toHaveLength(0);
      expect(dataUrl2).toHaveLength(0);
    });
  });
});
