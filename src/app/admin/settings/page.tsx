"use client";

import React, { useState } from 'react';
import { AdminLayout } from '@/components/AdminLayout';
import { useAuth } from '@/context/AuthContext';

export default function AdminSettingsPage() {
  const { user } = useAuth();
  
  // Settings forms
  const [storeName, setStoreName] = useState('TechVerse Ltd');
  const [supportPhone, setSupportPhone] = useState('+44 20 7946 0912');
  const [supportEmail, setSupportEmail] = useState('support@techverse.com');
  const [vatRate, setVatRate] = useState('20');
  const [freeShippingThreshold, setFreeShippingThreshold] = useState('50');

  const [successMsg, setSuccessMsg] = useState('');

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg('Global shop configurations saved successfully!');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  return (
    <AdminLayout>
      <div className="space-y-6 select-none font-sans max-w-4xl text-[13px] md:text-[14px]">
        
        {/* Header */}
        <div className="border-b border-outline-variant/30 pb-5">
          <span className="text-[12px] font-bold text-secondary uppercase tracking-widest block mb-1">Portal Admin</span>
          <h1 className="text-[28px] font-extrabold text-primary font-headline">Portal Settings</h1>
        </div>

        {/* Success message Notice */}
        {successMsg && (
          <div className="p-4 bg-status-success/10 border-l-4 border-status-success rounded-xl text-[13px] font-bold text-status-success flex items-start gap-2.5">
            <span className="material-symbols-outlined text-[18px]">check_circle</span>
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSaveSettings} className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Shop Meta Info */}
          <div className="bg-white border border-outline-variant/30 rounded-2xl p-6 md:p-8 shadow-sm space-y-5">
            <h3 className="font-extrabold text-[16px] text-primary font-headline border-b border-outline-variant/20 pb-3 flex items-center gap-2">
              <span className="material-symbols-outlined text-[20px]">store</span>
              Global Shop Details
            </h3>

            <div>
              <label className="block text-[13px] font-bold text-text-primary mb-1.5 font-sans">Business Store Name</label>
              <input
                type="text"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                required
                className="w-full bg-surface-container rounded-lg py-2.5 px-4 outline-none text-[13px] border border-outline-variant/20 text-text-primary focus:ring-1 focus:ring-primary focus:bg-white transition-all font-sans"
              />
            </div>

            <div>
              <label className="block text-[13px] font-bold text-text-primary mb-1.5 font-sans">Support Support Phone</label>
              <input
                type="text"
                value={supportPhone}
                onChange={(e) => setSupportPhone(e.target.value)}
                required
                className="w-full bg-surface-container rounded-lg py-2.5 px-4 outline-none text-[13px] border border-outline-variant/20 text-text-primary focus:ring-1 focus:ring-primary focus:bg-white transition-all font-sans"
              />
            </div>

            <div>
              <label className="block text-[13px] font-bold text-text-primary mb-1.5 font-sans">Support Queries Email</label>
              <input
                type="email"
                value={supportEmail}
                onChange={(e) => setSupportEmail(e.target.value)}
                required
                className="w-full bg-surface-container rounded-lg py-2.5 px-4 outline-none text-[13px] border border-outline-variant/20 text-text-primary focus:ring-1 focus:ring-primary focus:bg-white transition-all font-sans"
              />
            </div>
          </div>

          {/* Tax & Financial integrations */}
          <div className="bg-white border border-outline-variant/30 rounded-2xl p-6 md:p-8 shadow-sm flex flex-col justify-between">
            <div className="space-y-5">
              <h3 className="font-extrabold text-[16px] text-primary font-headline border-b border-outline-variant/20 pb-3 flex items-center gap-2">
                <span className="material-symbols-outlined text-[20px]">currency_exchange</span>
                Taxes &amp; Fulfilment Settings
              </h3>

              <div>
                <label className="block text-[13px] font-bold text-text-primary mb-1.5 font-sans">Standard VAT Tax Rate (%)</label>
                <input
                  type="number"
                  value={vatRate}
                  onChange={(e) => setVatRate(e.target.value)}
                  required
                  className="w-full bg-surface-container rounded-lg py-2.5 px-4 outline-none text-[13px] border border-outline-variant/20 text-text-primary focus:ring-1 focus:ring-primary focus:bg-white transition-all font-sans"
                />
              </div>

              <div>
                <label className="block text-[13px] font-bold text-text-primary mb-1.5 font-sans">Free Shipping Minimum Basket (£)</label>
                <input
                  type="number"
                  value={freeShippingThreshold}
                  onChange={(e) => setFreeShippingThreshold(e.target.value)}
                  required
                  className="w-full bg-surface-container rounded-lg py-2.5 px-4 outline-none text-[13px] border border-outline-variant/20 text-text-primary focus:ring-1 focus:ring-primary focus:bg-white transition-all font-sans"
                />
              </div>

              <div className="border-t border-outline-variant/10 pt-4">
                <span className="block text-[12px] font-bold text-text-primary">Stripe Payment Gateway Integration</span>
                <div className="mt-2 p-3 bg-status-success/15 border border-status-success/30 rounded-lg text-[12px] text-status-success flex items-center gap-2 font-bold">
                  <span className="material-symbols-outlined text-[18px]">verified</span>
                  Stripe Checkout Sessions Active (Mock Fallback Enabled)
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-secondary text-on-secondary py-3.5 rounded-xl font-bold hover:opacity-95 transition-opacity cursor-pointer mt-8 flex items-center justify-center gap-2 shadow"
            >
              <span className="material-symbols-outlined text-[18px]">save</span>
              Save Shop Settings
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}
