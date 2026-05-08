export type Role = 'ORGANIZER' | 'PARTICIPANT';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  createdAt: string;
}
