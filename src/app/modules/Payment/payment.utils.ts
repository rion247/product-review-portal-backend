import axios from 'axios';
import { StatusCodes } from 'http-status-codes';
import config from '../../config';
import APIError from '../../errors/APIError';
import type { TInitiatePayment } from './payment.interface';

export const initiatePayment = async (paymentData: TInitiatePayment) => {
  try {
    const data = {
      store_id: config.ssl_commerz_store_id,
      store_passwd: config.ssl_commerz_store_password,
      total_amount: paymentData?.amount,
      currency: 'BDT',
      tran_id: paymentData?.transactionId,
      success_url: config.ssl_commerz_success_url,
      fail_url: config.ssl_commerz_fail_url,
      cancel_url: config.ssl_commerz_cancel_url,
      ipn_url: config.ssl_commerz_ipn_url,
      shipping_method: 'N/A',
      product_name: paymentData?.product_name,
      product_category: paymentData?.product_category,
      product_profile: 'general',
      cus_name: `${paymentData?.name?.firstName} ${paymentData?.name?.middleName} ${paymentData?.name?.lastName}`,
      cus_email: paymentData?.email,
      cus_add1: paymentData?.address,
      cus_add2: 'N/A',
      cus_city: 'N/A',
      cus_state: 'N/A',
      cus_postcode: 'N/A',
      cus_country: 'Bangladesh',
      cus_phone: 'N/A',
      cus_fax: 'N/A',
      ship_name: 'N/A',
      ship_add1: 'N/A',
      ship_add2: 'N/A',
      ship_city: 'N/A',
      ship_state: 'N/A',
      ship_postcode: 1000,
      ship_country: 'Bangladesh',
    };

    const response = await axios({
      method: 'POST',
      url: config.ssl_commerz_generate_transaction_api as string,
      data,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });

    return response.data;
  } catch (err) {
    throw new APIError(StatusCodes.BAD_REQUEST, 'Something went wrong');
  }
};

export const checkPaymentValidation = async (query: { val_id: string }) => {
  try {
    const response = await axios({
      method: 'GET',
      url: `${config.ssl_commerz_validation_api}?val_id=${query?.val_id}& store_id=${config.ssl_commerz_store_id}&store_passwd=${config.ssl_commerz_store_password}&format=json,`,
    });

    return response.data;
  } catch (err) {
    throw new APIError(StatusCodes.BAD_REQUEST, 'Payment Failed');
  }
};
