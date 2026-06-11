"use client";

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();

  const redirectPath = searchParams.get('redirect') || '/';
  const infoMessage = searchParams.get('message') || '';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    if (!email || !password) {
      setErrorMsg('Please enter both email and password.');
      setLoading(false);
      return;
    }

    const res = await login(email, password);
    if (res.success) {
      router.push(redirectPath);
    } else {
      setErrorMsg(res.message || 'Login failed. Try again.');
      setLoading(false);
    }
  };

  return (
    <main className="flex-grow flex items-center justify-center py-16 px-4">
      <div className="w-full max-w-md bg-white border border-outline-variant/30 rounded-2xl p-8 shadow-md">
        {/* Header */}
        <div className="text-center mb-8 select-none">
          <h1 className="text-[28px] font-extrabold text-primary font-headline">Welcome Back</h1>
          <p className="text-[13px] text-text-secondary mt-1.5">Sign in to your TechVerse account</p>
        </div>

        {/* Info Notice for Checkout Flow */}
        {infoMessage && (
          <div className="mb-6 p-4 bg-primary-container/10 border-l-4 border-primary rounded text-[13px] font-bold text-primary flex items-start gap-2.5">
            <span className="material-symbols-outlined text-[18px]">info</span>
            <span>{infoMessage}</span>
          </div>
        )}

        {/* Error Message */}
        {errorMsg && (
          <div className="mb-6 p-4 bg-status-error/10 border-l-4 border-status-error rounded text-[13px] font-bold text-status-error flex items-start gap-2.5">
            <span className="material-symbols-outlined text-[18px]">error</span>
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-[13px] font-bold text-text-primary mb-1.5">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your.email@example.com"
              required
              className="w-full bg-surface-container rounded-lg py-3 px-4 outline-none text-[13px] border border-outline-variant/20 text-text-primary focus:ring-1 focus:ring-primary focus:bg-white transition-all"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5 select-none">
              <label className="block text-[13px] font-bold text-text-primary">Password</label>
              <a href="#" className="text-[11px] font-bold text-secondary hover:underline">Forgot?</a>
            </div>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••"
              required
              className="w-full bg-surface-container rounded-lg py-3 px-4 outline-none text-[13px] border border-outline-variant/20 text-text-primary focus:ring-1 focus:ring-primary focus:bg-white transition-all"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary text-on-primary py-3 rounded-lg text-[13px] font-bold hover:opacity-95 transition-opacity cursor-pointer flex items-center justify-center gap-2 mt-4"
          >
            {loading ? (
              <span>Signing In...</span>
            ) : (
              <>
                <span className="material-symbols-outlined text-[18px]">login</span>
                <span>Sign In</span>
              </>
            )}
          </button>
        </form>

        {/* Register Redirect link */}
        <div className="text-center mt-6 text-[13px] text-text-secondary select-none border-t border-outline-variant/10 pt-5">
          Don't have an account?{' '}
          <Link 
            href={`/register?redirect=${encodeURIComponent(redirectPath)}`} 
            className="font-bold text-secondary hover:underline cursor-pointer"
          >
            Create Account
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <Suspense fallback={
        <main className="flex-grow flex items-center justify-center py-16 px-4">
          <div className="text-center py-16 select-none">
            <div className="h-12 w-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <h2 className="text-[18px] font-bold text-primary">Loading Account Portal...</h2>
          </div>
        </main>
      }>
        <LoginContent />
      </Suspense>
      <Footer />
    </div>
  );
}
