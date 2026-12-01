type TName = {
  firstName: string;
  middleName?: string;
  lastName: string;
};

export type TGender = 'MALE' | 'FEMALE';

export type TAdminPayload = {
  name: TName;
  email: string;
  gender: TGender;
  address: string;
  contactNumber: string;
  profilePhoto?: string;
};

export type IAdminFilterRequest = {
  searchTerm?: string | undefined;
  email?: string | undefined;
  gender?: string | undefined;
  contactNumber?: string | undefined;
};
