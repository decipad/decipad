export const getSafeUsername = (user: User): string => {
  return user.name || user.email;
};

export interface User {
  id: string;
  name?: string;
  email: string;
  image?: string;
}
