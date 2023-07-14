export type FileType = 'image' | 'media' | 'data';

export const MAX_UPLOAD_FILE_SIZE = {
  // attachments
  image: 10_000_000, // change to 2
  // not supported yet
  media: 5_000_000,
  data: 10_000_000, // 500kb
  // notebooks
  notebook: 10_000_000,
};

export const SUPPORTED_FILE_TYPES = Object.keys(MAX_UPLOAD_FILE_SIZE);

// remove this
export const MAX_IMPORT_CELL_COUNT = {
  free: 10000,
  pro: 300000, // 10k
};

// add limit per row

// per workspace
export const MAX_QUERY_EXEC_COUNT = {
  free: 50,
  pro: 500,
};
