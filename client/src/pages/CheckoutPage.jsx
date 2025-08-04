import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { loadStripe } from '@stripe/stripe-js';

import { useGlobalContext } from '../provider/GlobalProvider';
import { DisplayPriceInRupees } from '../utils/DisplayPriceInRupees';
import AddAddress from '../components/AddAddress';
import AxiosToastError from '../utils/AxiosToastError';
import Axios from '../utils/Axios';
import SummaryApi from '../common/SummaryApi';

const CheckoutPage = () => {
  const { notDiscountTotalPrice, totalPrice, totalQty, fetchCartItem, fetchOrder } = useGlobalContext();

  const addressList = useSelector((state) => state.addresses.addressList);
  const cartItemsList = useSelector((state) => state.cartItem.cart);

  const [openAddress, setOpenAddress] = useState(false);
  const [selectAddress, setSelectAddress] = useState(0);

  const navigate = useNavigate();

  const handleCashOnDelivery = async () => {
    try {
      const response = await Axios({
        ...SummaryApi.CashOnDeliveryOrder,
        data: {
          list_items: cartItemsList,
          addressId: addressList[selectAddress]?._id,
          subTotalAmt: totalPrice,
          totalAmt: totalPrice,
        },
      });

      const { data: responseData } = response;

      if (responseData.success) {
        toast.success(responseData.message);
        fetchCartItem?.();
        fetchOrder?.();
        navigate('/success', { state: { text: 'Order' } });
      }
    } catch (error) {
      AxiosToastError(error);
    }
  };

  const handleOnlinePayment = async () => {
    try {
      toast.loading('Loading...');
      const stripePublicKey = import.meta.env.VITE_STRIPE_PUBLIC_KEY;
      const stripe = await loadStripe(stripePublicKey);

      const response = await Axios({
        ...SummaryApi.payment_url,
        data: {
          list_items: cartItemsList,
          addressId: addressList[selectAddress]?._id,
          subTotalAmt: totalPrice,
          totalAmt: totalPrice,
        },
      });

      const { data: responseData } = response;

      await stripe.redirectToCheckout({ sessionId: responseData.id });

      fetchCartItem?.();
      fetchOrder?.();
    } catch (error) {
      AxiosToastError(error);
    }
  };

  return (
    <section className="bg-blue-50 min-h-screen">
      <div className="container mx-auto p-4 flex flex-col lg:flex-row gap-5">
        {/* Address Section */}
        <div className="w-full">
          <h3 className="text-lg font-semibold mb-2">Choose your address</h3>
          <div className="bg-white p-3 grid gap-4">
            {addressList.map((address, index) => (
              address.status && (
                <label key={index} htmlFor={`address${index}`}>
                  <div className="border rounded p-3 flex gap-3 hover:bg-blue-50 transition-all">
                    <input
                      id={`address${index}`}
                      type="radio"
                      name="address"
                      value={index}
                      checked={selectAddress === index}
                      onChange={(e) => setSelectAddress(Number(e.target.value))}
                    />
                    <div className="ml-2 text-sm">
                      <p>{address.address_line}</p>
                      <p>{address.city}, {address.state}</p>
                      <p>{address.country} - {address.pincode}</p>
                      <p>{address.mobile}</p>
                    </div>
                  </div>
                </label>
              )
            ))}

            <div
              onClick={() => setOpenAddress(true)}
              className="h-16 border-2 border-dashed border-blue-300 bg-blue-50 hover:bg-blue-100 flex justify-center items-center cursor-pointer rounded"
            >
              + Add Address
            </div>
          </div>
        </div>

        {/* Summary Section */}
        <div className="w-full max-w-md bg-white rounded-md shadow p-4">
          <h3 className="text-lg font-semibold mb-4">Summary</h3>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <p>Items Total</p>
              <p className="flex gap-2">
                <span className="line-through text-gray-400">{DisplayPriceInRupees(notDiscountTotalPrice)}</span>
                <span>{DisplayPriceInRupees(totalPrice)}</span>
              </p>
            </div>
            <div className="flex justify-between">
              <p>Quantity Total</p>
              <p>{totalQty} item(s)</p>
            </div>
            <div className="flex justify-between">
              <p>Delivery Charge</p>
              <p className="text-green-600 font-semibold">Free</p>
            </div>
            <hr />
            <div className="flex justify-between font-semibold text-base">
              <p>Grand Total</p>
              <p>{DisplayPriceInRupees(totalPrice)}</p>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3">
            <button
              onClick={handleOnlinePayment}
              className="py-2 px-4 bg-green-600 hover:bg-green-700 text-white rounded font-semibold"
            >
              Pay Online
            </button>

            <button
              onClick={handleCashOnDelivery}
              className="py-2 px-4 border-2 border-green-600 text-green-600 hover:bg-green-600 hover:text-white rounded font-semibold"
            >
              Cash on Delivery
            </button>
          </div>
        </div>
      </div>

      {openAddress && <AddAddress close={() => setOpenAddress(false)} />}
    </section>
  );
};

export default CheckoutPage;
