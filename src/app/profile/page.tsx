"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { useAuth } from '@/context/AuthContext';

export default function UserProfilePage() {
  const router = useRouter();
  const { user, token, loading: authLoading, updateProfile } = useAuth();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('United Kingdom');
  
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login?redirect=/profile');
    } else if (user) {
      setName(user.name || '');
      setPhone(user.phone || '');
      if (user.address) {
        setStreet(user.address.street || '');
        setCity(user.address.city || '');
        setPostalCode(user.address.postalCode || '');
        setCountry(user.address.country || 'United Kingdom');
      }
    }
  }, [user, authLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');
    setUpdating(true);

    if (password && password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      setUpdating(false);
      return;
    }

    const res = await updateProfile({
      name,
      phone,
      password: password || undefined,
      address: {
        street,
        city,
        postalCode,
        country,
      },
    });

    if (res.success) {
      setSuccessMsg('Profile updated successfully!');
      setPassword('');
      setConfirmPassword('');
    } else {
      setErrorMsg(res.message || 'Failed to update profile.');
    }
    setUpdating(false);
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

      <main className="flex-grow max-w-4xl mx-auto px-4 py-10 w-full select-none">
        <h1 className="text-[28px] md:text-[36px] font-extrabold text-primary mb-8 font-headline text-center md:text-left">
          Manage Profile
        </h1>

        {successMsg && (
          <div className="mb-6 p-4 bg-status-success/10 border-l-4 border-status-success rounded-xl text-[13px] font-bold text-status-success flex items-start gap-2.5">
            <span className="material-symbols-outlined text-[18px]">check_circle</span>
            <span>{successMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div className="mb-6 p-4 bg-status-error/10 border-l-4 border-status-error rounded-xl text-[13px] font-bold text-status-error flex items-start gap-2.5">
            <span className="material-symbols-outlined text-[18px]">error</span>
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* General Info Card */}
          <div className="bg-white border border-outline-variant/30 rounded-2xl p-6 md:p-8 shadow-sm space-y-5">
            <h3 className="font-extrabold text-[18px] text-primary mb-2 font-headline border-b border-outline-variant/20 pb-3 flex items-center gap-2">
              <span className="material-symbols-outlined text-[20px]">person</span>
              Personal Details
            </h3>

            <div>
              <label className="block text-[13px] font-bold text-text-primary mb-1.5 font-sans">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full bg-surface-container rounded-lg py-2.5 px-4 outline-none text-[13px] border border-outline-variant/20 text-text-primary focus:ring-1 focus:ring-primary focus:bg-white transition-all font-sans"
              />
            </div>

            <div>
              <label className="block text-[13px] font-bold text-text-primary mb-1.5 font-sans">Email Address (Read Only)</label>
              <input
                type="email"
                value={user.email}
                disabled
                className="w-full bg-surface-container-low text-outline rounded-lg py-2.5 px-4 outline-none text-[13px] border border-outline-variant/10 cursor-not-allowed font-sans"
              />
            </div>

            <div>
              <label className="block text-[13px] font-bold text-text-primary mb-1.5 font-sans">Phone Number</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+44 7911 123456"
                className="w-full bg-surface-container rounded-lg py-2.5 px-4 outline-none text-[13px] border border-outline-variant/20 text-text-primary focus:ring-1 focus:ring-primary focus:bg-white transition-all font-sans"
              />
            </div>

            <div className="border-t border-outline-variant/20 pt-5 space-y-4">
              <h4 className="font-bold text-[14px] text-text-primary">Change Password</h4>
              
              <div>
                <label className="block text-[12px] font-bold text-text-secondary mb-1.5 font-sans">New Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Leave empty to keep current"
                  className="w-full bg-surface-container rounded-lg py-2.5 px-4 outline-none text-[13px] border border-outline-variant/20 text-text-primary focus:ring-1 focus:ring-primary focus:bg-white transition-all font-sans"
                />
              </div>

              <div>
                <label className="block text-[12px] font-bold text-text-secondary mb-1.5 font-sans">Confirm New Password</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Leave empty to keep current"
                  className="w-full bg-surface-container rounded-lg py-2.5 px-4 outline-none text-[13px] border border-outline-variant/20 text-text-primary focus:ring-1 focus:ring-primary focus:bg-white transition-all font-sans"
                />
              </div>
            </div>
          </div>

          {/* Address Details Card */}
          <div className="bg-white border border-outline-variant/30 rounded-2xl p-6 md:p-8 shadow-sm flex flex-col justify-between">
            <div className="space-y-5">
              <h3 className="font-extrabold text-[18px] text-primary mb-2 font-headline border-b border-outline-variant/20 pb-3 flex items-center gap-2">
                <span className="material-symbols-outlined text-[20px]">location_on</span>
                Shipping Address
              </h3>

              <div>
                <label className="block text-[13px] font-bold text-text-primary mb-1.5 font-sans">Street Address</label>
                <input
                  type="text"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  placeholder="123 Baker Street"
                  className="w-full bg-surface-container rounded-lg py-2.5 px-4 outline-none text-[13px] border border-outline-variant/20 text-text-primary focus:ring-1 focus:ring-primary focus:bg-white transition-all font-sans"
                />
              </div>

              <div>
                <label className="block text-[13px] font-bold text-text-primary mb-1.5 font-sans">City / Town</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="London"
                  className="w-full bg-surface-container rounded-lg py-2.5 px-4 outline-none text-[13px] border border-outline-variant/20 text-text-primary focus:ring-1 focus:ring-primary focus:bg-white transition-all font-sans"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[13px] font-bold text-text-primary mb-1.5 font-sans">Postal Code</label>
                  <input
                    type="text"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="NW1 6XE"
                    className="w-full bg-surface-container rounded-lg py-2.5 px-4 outline-none text-[13px] border border-outline-variant/20 text-text-primary focus:ring-1 focus:ring-primary focus:bg-white transition-all font-sans"
                  />
                </div>

                <div>
                  <label className="block text-[13px] font-bold text-text-primary mb-1.5 font-sans">Country</label>
                  <input
                    type="text"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    placeholder="United Kingdom"
                    className="w-full bg-surface-container rounded-lg py-2.5 px-4 outline-none text-[13px] border border-outline-variant/20 text-text-primary focus:ring-1 focus:ring-primary focus:bg-white transition-all font-sans"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={updating}
              className="w-full bg-secondary text-on-secondary py-3.5 rounded-xl text-[14px] font-bold hover:opacity-95 transition-opacity cursor-pointer mt-8 flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]">save</span>
              {updating ? 'Saving Details...' : 'Save Profile Changes'}
            </button>
          </div>
        </form>
      </main>

      <Footer />
    </div>
  );
}
