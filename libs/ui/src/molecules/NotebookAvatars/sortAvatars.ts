import { NotebookAvatar } from './NotebookAvatars';

const sortCriteria = {
  ADMIN: 0,
  WRITE: 1,
  READ: 2,
};

export const sortAvatars = (jsonList: NotebookAvatar[]) =>
  jsonList.sort((a, b) => {
    const permissionA = a.permission;
    const permissionB = b.permission;

    // Compare the sorting criteria
    const criteriaComparison =
      sortCriteria[permissionA] - sortCriteria[permissionB];

    if (criteriaComparison === 0) {
      // If the criteria are the same, sort alphabetically by name or email
      const nameA = (a.user.name || a.user.email || '').toLowerCase();
      const nameB = (b.user.name || b.user.email || '').toLowerCase();
      return nameA.localeCompare(nameB);
    }

    return criteriaComparison;
  });
