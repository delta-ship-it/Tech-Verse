"use client";

import React from 'react';
import Link from 'next/link';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';

export default function CheckoutCancelPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-grow flex items-center justify-center py-16 px-4">
        <div className="w-full max-w-md bg-white border border-outline-variant/30 rounded-2xl p-8 shadow-md text-center select-none">
          <span className="material-symbols-outlined text-[64px] text-status-warning icon-fill mb-4">shopping_cart</span>
          <h1 className="text-[24px] font-extrabold text-primary font-headline">Checkout Cancelled</h1>
          <p className="text-[13px] text-text-secondary mt-2 leading-relaxed">
            Your secure payment checkout session was cancelled. Don't worry, your items have been safely preserved in your basket.
          </p>
          <div className="flex flex-col gap-3 mt-8">
            <Link
              href="/cart"
              className="w-full bg-primary text-on-primary py-3 rounded-lg text-[13px] font-bold hover:opacity-95 transition-opacity text-center block"
            >
              Return to Basket
            </Link>
            <Link
              href="/category/all"
              className="w-full border border-outline-variant text-text-primary py-3 rounded-lg text-[13px] font-bold hover:bg-surface-container transition-colors text-center block"
            >
              Continue Browsing
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
