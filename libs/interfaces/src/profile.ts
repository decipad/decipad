export const getSafeUsername = (user: User): string => {
  return user.name;
};

export interface User {
  id: string;
  name: string;
  email?: string;
  image?: string;
}
