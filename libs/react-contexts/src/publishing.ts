import { create } from 'zustand';

interface PublishignStore {
  privateLinks: string[];

  createPrivateLink: (name: string) => void;
  deletePrivateLink: (name: string) => void;
}

export const usePublishingStore = create<PublishignStore>((set) => ({
  privateLinks: [],
  createPrivateLink: (name: string) => {
    set((state) => {
      return {
        privateLinks: [...state.privateLinks, name],
      };
    });
  },
  deletePrivateLink: (name: string) => {
    set((state) => {
      return {
        privateLinks: state.privateLinks.filter((link) => link !== name),
      };
    });
  },
}));
