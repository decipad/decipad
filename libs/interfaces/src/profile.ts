export interface User {
  id: string;
  name?: string;
  description?: string;
  username?: string;
  email?: string;
  image?: string;
  intercomUserHash?: string;
  onboarded?: boolean;
}
