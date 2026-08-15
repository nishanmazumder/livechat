export type User = {
  id?: string;
  username?: string;
};

export type AuthContextType = {
  user: User;
  socket: any;
  login: (crendential: any) => Promise<boolean>;
  logout: () => Promise<void>;
};

export type UserLogin = {
  email: string;
  password: string;
};

export interface LoginResponse {
    accessToken: string;
}

export interface JWTDecode {
    id: string;
    username: string;
}