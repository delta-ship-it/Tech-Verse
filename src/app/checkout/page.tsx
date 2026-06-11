"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';

export default function CheckoutPage() {
  const router = useRouter();
  const { user, token, loading: authLoading } = useAuth();
  const { cartItems, cartTotal, clearCart } = useCart();

  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('United Kingdom');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login?redirect=/checkout&message=Please login or create an account to continue checkout.');
    } else if (user && user.address) {
      setStreet(user.address.street || '');
      setCity(user.address.city || '');
      setPostalCode(user.address.postalCode || '');
      setCountry(user.address.country || 'United Kingdom');
    }
  }, [user, authLoading]);

  // If no items in cart, redirect back to cart
  useEffect(() => {
    if (!authLoading && cartItems.length === 0) {
      router.push('/cart');
    }
  }, [cartItems, authLoading]);

  const shippingPrice = cartTotal > 50 ? 0 : 9.99;
  const taxPrice = Math.round(cartTotal * 0.2 * 100) / 100;
  const grandTotal = cartTotal + shippingPrice;

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    if (!street || !city || !postalCode || !country) {
      setErrorMsg('Please enter all required shipping details.');
      setLoading(false);
      return;
    }

    try {
      const orderData = {
        orderItems: cartItems.map((item) => ({
          product: item.product._id,
          name: item.product.name,
          quantity: item.quantity,
          price: item.product.discountPrice && item.product.discountPrice > 0 
            ? item.product.discountPrice 
            : item.product.price,
          image: item.product.images[0] || '',
        })),
        shippingAddress: {
          street,
          city,
          postalCode,
          country,
        },
        paymentMethod: 'stripe',
        itemsPrice: cartTotal,
        taxPrice,
        shippingPrice,
        totalPrice: grandTotal,
      };

      const res = await axios.post(`${API_URL}/orders`, orderData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.data.success && res.data.checkoutUrl) {
        // Redirect user to Stripe Checkout secure page!
        window.location.href = res.data.checkoutUrl;
      } else {
        setErrorMsg('Failed to process payment. Try again.');
        setLoading(false);
      }
    } catch (error: any) {
      const msg = error.response?.data?.message || 'Error occurred while creating order.';
      setErrorMsg(msg);
      setLoading(false);
    }
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-grow flex items-center justify-center">
          <div className="h-12 w-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-grow max-w-[1280px] mx-auto px-4 md:px-10 py-10 w-full select-none">
        <h1 className="text-[28px] md:text-[36px] font-extrabold text-primary mb-8 font-headline">
          Shipping &amp; Secure Checkout
        </h1>

        {errorMsg && (
          <div className="mb-8 p-4 bg-status-error/10 border-l-4 border-status-error rounded-xl text-[13px] font-bold text-status-error flex items-start gap-2.5 max-w-4xl">
            <span className="material-symbols-outlined text-[18px]">error</span>
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Left Box: Shipping Address Form */}
          <form onSubmit={handlePlaceOrder} className="flex-grow bg-white border border-outline-variant/30 rounded-2xl p-6 md:p-8 shadow-sm space-y-6">
            <h3 className="font-extrabold text-[18px] text-primary mb-4 font-headline border-b border-outline-variant/20 pb-3 flex items-center gap-2">
              <span className="material-symbols-outlined text-[20px]">local_shipping</span>
              Delivery Address
            </h3>

            <div>
              <label className="block text-[13px] font-bold text-text-primary mb-1.5">Street Address *</label>
              <input
                type="text"
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                placeholder="42 Baker Street"
                required
                className="w-full bg-surface-container rounded-lg py-2.5 px-4 outline-none text-[13px] border border-outline-variant/20 text-text-primary focus:ring-1 focus:ring-primary focus:bg-white transition-all"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-[13px] font-bold text-text-primary mb-1.5">Town / City *</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="London"
                  required
                  className="w-full bg-surface-container rounded-lg py-2.5 px-4 outline-none text-[13px] border border-outline-variant/20 text-text-primary focus:ring-1 focus:ring-primary focus:bg-white transition-all"
                />
              </div>

              <div>
                <label className="block text-[13px] font-bold text-text-primary mb-1.5">Postal Code *</label>
                <input
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="NW1 6XE"
                  required
                  className="w-full bg-surface-container rounded-lg py-2.5 px-4 outline-none text-[13px] border border-outline-variant/20 text-text-primary focus:ring-1 focus:ring-primary focus:bg-white transition-all"
                />
              </div>

              <div>
                <label className="block text-[13px] font-bold text-text-primary mb-1.5">Country *</label>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="United Kingdom"
                  required
                  className="w-full bg-surface-container rounded-lg py-2.5 px-4 outline-none text-[13px] border border-outline-variant/20 text-text-primary focus:ring-1 focus:ring-primary focus:bg-white transition-all"
                />
              </div>
            </div>

            <h3 className="font-extrabold text-[18px] text-primary pt-6 border-t border-outline-variant/20 pb-3 flex items-center gap-2">
              <span className="material-symbols-outlined text-[20px]">credit_card</span>
              Payment Method
            </h3>
            <div className="p-4 bg-surface-container rounded-xl flex items-center justify-between border border-outline-variant/25">
              <div className="flex items-center gap-3">
                <input
                  type="radio"
                  checked
                  readOnly
                  className="text-primary focus:ring-primary h-4 w-4 border-outline-variant"
                />
                <div>
                  <span className="text-[13px] font-bold text-text-primary block">Stripe Online Payment</span>
                  <span className="text-[11px] text-text-secondary block">Redirects safely to Stripe's secure portal</span>
                </div>
              </div>
              <span className="material-symbols-outlined text-secondary text-[28px]">payments</span>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-secondary text-on-secondary py-4 rounded-xl text-[14px] font-bold hover:opacity-95 transition-opacity cursor-pointer shadow flex items-center justify-center gap-2"
            >
              {loading ? (
                <span>Generating Stripe Secure Session...</span>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[18px]">lock</span>
                  <span>Pay and Place Order</span>
                </>
              )}
            </button>
          </form>

          {/* Right Box: Order Summary */}
          <aside className="w-full lg:w-96 shrink-0 bg-white border border-outline-variant/30 rounded-2xl p-6 h-fit shadow-sm">
            <h3 className="font-extrabold text-[18px] text-primary mb-6 font-headline border-b border-outline-variant/20 pb-4">
              Your Order Items
            </h3>

            <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 border-b border-outline-variant/10 pb-6 mb-6">
              {cartItems.map((item) => {
                const itemPrice = item.product.discountPrice && item.product.discountPrice > 0 
                  ? item.product.discountPrice 
                  : item.product.price;
                return (
                  <div key={item.product._id} className="flex gap-3 items-center justify-between text-[13px]">
                    <div className="flex gap-2.5 items-center truncate">
                      <div className="h-12 w-12 bg-surface-container rounded-lg overflow-hidden shrink-0 border border-outline-variant/10 flex items-center justify-center">
                        <img src={item.product.images[0]} alt="" className="w-full h-full object-cover" />
                      </div>
                      <div className="truncate">
                        <span className="font-bold text-text-primary block truncate max-w-[160px]">{item.product.name}</span>
                        <span className="text-text-secondary text-[11px] block">Qty: {item.quantity}</span>
                      </div>
                    </div>
                    <span className="font-bold text-primary shrink-0">£{(itemPrice * item.quantity).toFixed(2)}</span>
                  </div>
                );
              })}
            </div>

            <div className="space-y-4 text-[13px] md:text-[14px]">
              <div className="flex justify-between text-text-secondary">
                <span>Items Subtotal</span>
                <span className="font-bold text-text-primary">£{cartTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-text-secondary">
                <span>Standard Delivery</span>
                <span className="font-bold text-text-primary">
                  {shippingPrice === 0 ? 'FREE' : `£${shippingPrice.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between text-text-secondary text-[12px]">
                <span>VAT (20% included)</span>
                <span>£{taxPrice.toFixed(2)}</span>
              </div>

              <div className="border-t border-outline-variant/20 pt-4 flex justify-between items-end">
                <span className="text-[14px] font-bold text-text-primary">Grand Total</span>
                <span className="text-[22px] md:text-[24px] font-extrabold text-primary font-headline leading-none">
                  £{grandTotal.toFixed(2)}
                </span>
              </div>
            </div>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
}
