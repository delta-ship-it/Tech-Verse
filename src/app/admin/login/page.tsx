"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

export default function AdminLoginPage() {
  const router = useRouter();
  const { login, user, token, loading } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [btnLoading, setBtnLoading] = useState(false);

  useEffect(() => {
    if (!loading && user && token && user.role === 'admin') {
      router.push('/admin/dashboard');
    }
  }, [user, token, loading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setBtnLoading(true);

    if (!email || !password) {
      setErrorMsg('Please enter both admin email and password.');
      setBtnLoading(false);
      return;
    }

    const res = await login(email, password);
    if (res.success) {
      // Check if logged in user is admin
      const storedUser = localStorage.getItem('techverse_user');
      if (storedUser) {
        const parsed = JSON.parse(storedUser);
        if (parsed.role === 'admin') {
          router.push('/admin/dashboard');
          return;
        }
      }
      setErrorMsg('Access Denied. You are not authorized as an admin.');
      setBtnLoading(false);
    } else {
      setErrorMsg(res.message || 'Invalid credentials. Access denied.');
      setBtnLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-screen bg-primary flex items-center justify-center p-4 select-none font-body text-[14px]">
      <div className="w-full max-w-md bg-white rounded-2xl p-8 shadow-2xl">
        {/* Profile logo representation */}
        <div className="text-center mb-6">
          <div className="w-16 h-16 rounded-full bg-primary-container/10 border border-primary/20 flex items-center justify-center mx-auto mb-4">
            <span className="material-symbols-outlined text-[36px] text-primary">admin_panel_settings</span>
          </div>
          <h1 className="text-[28px] font-extrabold text-primary font-headline">TechVerse Admin</h1>
          <p className="text-[13px] text-text-secondary mt-1">Management Portal Control Panel</p>
        </div>

        {/* Error message Notice */}
        {errorMsg && (
          <div className="mb-6 p-4 bg-status-error/10 border-l-4 border-status-error rounded-xl text-[13px] font-bold text-status-error flex items-start gap-2.5">
            <span className="material-symbols-outlined text-[18px]">error</span>
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-[13px] font-bold text-text-primary mb-1.5 font-sans">Admin Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@techverse.com"
              required
              className="w-full bg-surface-container rounded-lg py-3 px-4 outline-none text-[13px] border border-outline-variant/20 text-text-primary focus:ring-1 focus:ring-primary focus:bg-white transition-all font-sans"
            />
          </div>

          <div>
            <label className="block text-[13px] font-bold text-text-primary mb-1.5 font-sans">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••"
              required
              className="w-full bg-surface-container rounded-lg py-3 px-4 outline-none text-[13px] border border-outline-variant/20 text-text-primary focus:ring-1 focus:ring-primary focus:bg-white transition-all font-sans"
            />
          </div>

          <button
            type="submit"
            disabled={btnLoading}
            className="w-full bg-primary text-on-primary py-3 rounded-lg text-[13px] font-bold hover:opacity-95 transition-opacity cursor-pointer flex items-center justify-center gap-2 mt-6"
          >
            <span className="material-symbols-outlined text-[18px]">lock</span>
            {btnLoading ? 'Verifying Access Credentials...' : 'Sign In to Management'}
          </button>
        </form>

        <div className="text-center mt-6 text-[12px] text-text-secondary select-none border-t border-outline-variant/10 pt-4">
          <Link href="/" className="hover:text-primary hover:underline font-bold transition-colors">
            Return to Live Store
          </Link>
        </div>
      </div>
    </div>
  );
}
