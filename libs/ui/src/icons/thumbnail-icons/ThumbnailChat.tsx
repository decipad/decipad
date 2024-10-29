import { ThumbnailIcon } from './ThumbnailIcon';
import { ThumbnailChatDark, ThumbnailChatLight } from './themed';

export const ThumbnailChat = () => (
  <ThumbnailIcon light={<ThumbnailChatLight />} dark={<ThumbnailChatDark />} />
);
