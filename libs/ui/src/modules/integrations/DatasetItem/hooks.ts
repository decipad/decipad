import { Dataset } from '@decipad/interfaces';

export type DatasetItemProps = Readonly<{
  dataset: Dataset;
  incrementUsageBy: (_: number) => void;
  removeAttachment: (_: string) => void;
  removeDatasource: (_: string) => void;
}>;

const ONE_MEGABYTE = 1_000_000;

export const useDataset = ({
  dataset,
  incrementUsageBy,
  removeAttachment,
  removeDatasource,
}: DatasetItemProps): [string, () => void] => {
  switch (dataset.type) {
    case 'attachment':
      return [
        `${dataset.dataset.fileName} | Size: ${dataset.dataset.fileSize}`,
        () => {
          incrementUsageBy(-(dataset.dataset.fileSize / ONE_MEGABYTE));
          removeAttachment(dataset.dataset.id);
        },
      ];
    case 'data-source':
      return [
        `${dataset.dataset.name} | URL`,
        () => {
          removeDatasource(dataset.dataset.id);
        },
      ];
    default:
      return ['', () => {}];
  }
};
