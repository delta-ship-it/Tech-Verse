"use client";

import React from 'react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';

export default function SupportPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-grow max-w-4xl mx-auto px-4 py-16 w-full select-none text-center">
        <span className="material-symbols-outlined text-[64px] text-primary mb-4">contact_support</span>
        <h1 className="text-[32px] md:text-[40px] font-extrabold text-primary mb-4 font-headline">
          Help &amp; Support
        </h1>
        <p className="text-[15px] text-text-secondary leading-relaxed max-w-lg mx-auto mb-12">
          Have questions about your order, tracking, refunds, or hardware specifications? Our expert customer services team is here to assist.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
          <div className="bg-white border border-outline-variant/30 rounded-2xl p-6 shadow-sm">
            <span className="material-symbols-outlined text-secondary text-[32px] mb-3">call</span>
            <h3 className="font-bold text-[16px] text-text-primary mb-1">Phone Line Support</h3>
            <p className="text-[13px] text-text-secondary mb-4">Talk directly to a hardware expert.</p>
            <span className="font-bold text-primary text-[14px]">+44 20 7946 0912</span>
          </div>

          <div className="bg-white border border-outline-variant/30 rounded-2xl p-6 shadow-sm">
            <span className="material-symbols-outlined text-secondary text-[32px] mb-3">mail</span>
            <h3 className="font-bold text-[16px] text-text-primary mb-1">Email Queries</h3>
            <p className="text-[13px] text-text-secondary mb-4">We reply to all emails within 24 hours.</p>
            <span className="font-bold text-primary text-[14px]">support@techverse.com</span>
          </div>

          <div className="bg-white border border-outline-variant/30 rounded-2xl p-6 shadow-sm">
            <span className="material-symbols-outlined text-secondary text-[32px] mb-3">location_on</span>
            <h3 className="font-bold text-[16px] text-text-primary mb-1">London HQ Office</h3>
            <p className="text-[13px] text-text-secondary mb-4">Corporate headquarters locator.</p>
            <span className="font-bold text-primary text-[14px]">128 High Street, London</span>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
