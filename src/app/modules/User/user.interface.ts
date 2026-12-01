type TName = {
  firstName: string;
  middleName?: string;
  lastName: string;
};

export type TGender = 'MALE' | 'FEMALE';

export type TUserPayload = {
  name: TName;
  email: string;
  gender: TGender;
  address: string;
  contactNumber: string;
  profilePhoto?: string;
};

export type IUserFilterRequest = {
  searchTerm?: string | undefined;
  email?: string | undefined;
  gender?: string | undefined;
  contactNumber?: string | undefined;
};

export type TUserUpdatePayload = {
  name?: TName;
  gender?: TGender;
  address?: string;
  contactNumber?: string;
  profilePhoto?: string;
};
