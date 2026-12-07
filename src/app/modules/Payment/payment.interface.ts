export type TName = {
  firstName: string;
  middleName?: string;
  lastName: string;
};

export type TInitiatePayment = {
  amount: number;
  transactionId: string;
  name: TName;
  email: string;
  address: string;
  contactNumber: string;
  product_name: string;
  product_category: string;
};
