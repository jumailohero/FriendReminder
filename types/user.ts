export interface AppUser {

  uid: string;

  name: string;

  username: string;

  phone: string;

  email?: string;

  bio?: string;

  city?: string;

  avatar?: string;

  friends?: string[];
}