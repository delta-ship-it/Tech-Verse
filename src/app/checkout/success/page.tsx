"use client";

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import axios from 'axios';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';

function CheckoutSuccessContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { token, user } = useAuth();
  const { clearCart } = useCart();

  const sessionId = searchParams.get('session_id');
  const orderId = searchParams.get('order_id');

  const [verifying, setVerifying] = useState(true);
  const [success, setSuccess] = useState(false);
  const [order, setOrder] = useState<any>(null);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

  useEffect(() => {
    const verifyPayment = async () => {
      if (!sessionId || !token) return;
      try {
        const res = await axios.get(`${API_URL}/orders/verify/${sessionId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.data.success && res.data.paid) {
          setSuccess(true);
          setOrder(res.data.order);
          // Payment confirmed! Clear local cart.
          await clearCart();
        } else {
          setSuccess(false);
        }
      } catch (error) {
        console.error('Error verifying Stripe checkout session payment:', error);
        setSuccess(false);
      }
      setVerifying(false);
    };

    if (sessionId && token) {
      verifyPayment();
    } else if (!sessionId && orderId && token) {
      // In case we land here straight from a mock order creation
      setSuccess(true);
      setVerifying(false);
    } else {
      // If accessed without valid search queries
      setVerifying(false);
    }
  }, [sessionId, orderId, token]);

  return (
    <main className="flex-grow flex items-center justify-center py-16 px-4">
      {verifying ? (
        <div className="text-center py-16 select-none">
          <div className="h-12 w-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <h2 className="text-[18px] font-bold text-primary">Confirming Secure Payment...</h2>
          <p className="text-[13px] text-text-secondary mt-1">Please do not refresh this page.</p>
        </div>
      ) : success ? (
        <div className="w-full max-w-2xl bg-white border border-outline-variant/30 rounded-2xl p-6 md:p-10 shadow-md text-center select-none animate-fade-in">
          <span className="material-symbols-outlined text-[72px] text-status-success icon-fill mb-4">check_circle</span>
          <h1 className="text-[28px] md:text-[36px] font-extrabold text-primary font-headline">
            Thank you, {user?.name.split(' ')[0]}!
          </h1>
          <p className="text-[15px] font-bold text-text-primary mt-2">
            Your order has been placed successfully.
          </p>
          <p className="text-[13px] text-text-secondary mt-1 leading-relaxed max-w-md mx-auto">
            We have processed your payment and sent a confirmation email containing full tracking details.
          </p>

          {/* Receipt Summary Card */}
          {order && (
            <div className="my-8 bg-surface-container rounded-xl p-5 text-left border border-outline-variant/20 max-w-md mx-auto text-[13px]">
              <h3 className="font-bold text-text-primary mb-3 border-b border-outline-variant/10 pb-2">Order Receipt Summary</h3>
              <div className="space-y-2.5">
                <div className="flex justify-between">
                  <span className="text-text-secondary">Order Reference ID</span>
                  <span className="font-bold text-primary font-mono">{order._id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-secondary">Payment Method</span>
                  <span className="font-bold text-text-primary uppercase">{order.paymentMethod}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-secondary">Ship To</span>
                  <span className="font-bold text-text-primary">{order.shippingAddress.city}, {order.shippingAddress.postalCode}</span>
                </div>
                <div className="flex justify-between border-t border-outline-variant/10 pt-2.5 font-bold">
                  <span className="text-text-primary">Total Paid Amount</span>
                  <span className="text-[16px] text-primary">£{order.totalPrice.toFixed(2)}</span>
                </div>
              </div>
            </div>
          )}

          {/* Navigation links */}
          <div className="flex flex-col sm:flex-row justify-center items-center gap-4 mt-8">
            <Link
              href="/orders"
              className="bg-primary text-on-primary py-3 px-8 rounded-lg text-[13px] font-bold hover:opacity-95 transition-opacity w-full sm:w-auto text-center cursor-pointer"
            >
              Track My Orders
            </Link>
            <Link
              href="/category/all"
              className="border border-outline-variant text-text-primary py-3 px-8 rounded-lg text-[13px] font-bold hover:bg-surface-container transition-colors w-full sm:w-auto text-center cursor-pointer"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      ) : (
        <div className="w-full max-w-md bg-white border border-outline-variant/30 rounded-2xl p-8 shadow-md text-center select-none">
          <span className="material-symbols-outlined text-[64px] text-status-error icon-fill mb-4">cancel</span>
          <h1 className="text-[24px] font-extrabold text-primary font-headline">Payment Verification Failed</h1>
          <p className="text-[13px] text-text-secondary mt-2 leading-relaxed">
            We couldn't confirm payment processing for this checkout session. Please check your bank card or contact customer support.
          </p>
          <div className="flex flex-col gap-3 mt-8">
            <button
              onClick={() => router.push('/cart')}
              className="w-full bg-primary text-on-primary py-3 rounded-lg text-[13px] font-bold hover:opacity-95 transition-opacity cursor-pointer"
            >
              Return to Basket
            </button>
            <Link
              href="/support"
              className="w-full border border-outline-variant text-text-primary py-3 rounded-lg text-[13px] font-bold hover:bg-surface-container transition-colors cursor-pointer"
            >
              Contact Help Desk
            </Link>
          </div>
        </div>
      )}
    </main>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <Suspense fallback={
        <main className="flex-grow flex items-center justify-center py-16 px-4">
          <div className="text-center py-16 select-none">
            <div className="h-12 w-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <h2 className="text-[18px] font-bold text-primary">Loading Payment Verification...</h2>
          </div>
        </main>
      }>
        <CheckoutSuccessContent />
      </Suspense>
      <Footer />
    </div>
  );
}
