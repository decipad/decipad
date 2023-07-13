export type FileType = 'image' | 'media' | 'data';

// TODO: changes this to enable different thresholds per plan
export const MAX_UPLOAD_FILE_SIZE = {
  // attachments
  image: 10_000_000,
  // not supported yet
  media: 5_000_000,
  data: 10_000_000,
  // notebooks
  notebook: 10_000_000,
};

export const SUPPORTED_FILE_TYPES = Object.keys(MAX_UPLOAD_FILE_SIZE);

export const MAX_IMPORT_CELL_COUNT = {
  free: 10000,
  pro: 30000,
};

export const MAX_QUERY_EXEC_COUNT = {
  free: 50,
  pro: 500,
};
