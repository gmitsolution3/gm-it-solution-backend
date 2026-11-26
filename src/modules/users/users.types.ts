export type TUserRole = "user" | "admin";

export type TUser = {
  name: string;
  email: string;
  emailVerified: boolean;
  image: string;
  role: TUserRole;
};

export type TUpsertUserPayload = {
  name: string;
  email: string;
  role?: TUserRole;
};
