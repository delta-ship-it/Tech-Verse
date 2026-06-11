"use client";

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

interface AdminLayoutProps {
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const router = useRouter();
  const pathname = usePathname();
  const { user, token, logout, isAdmin, loading } = useAuth();

  useEffect(() => {
    if (!loading) {
      if (!user || !token) {
        router.push('/admin/login');
      } else if (user.role !== 'admin') {
        router.push('/login?message=Access Denied. Admin privileges required.');
      }
    }
  }, [user, token, loading]);

  if (loading || !user || user.role !== 'admin') {
    return (
      <div className="h-screen w-screen bg-background flex items-center justify-center">
        <div className="h-12 w-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const isActiveLink = (path: string) => pathname === path;

  return (
    <div className="h-screen w-screen overflow-hidden flex bg-background select-none font-body text-[14px]">
      
      {/* Admin Sidebar Navigation */}
      <nav className="fixed left-0 top-0 h-full w-64 bg-primary text-on-primary shadow-xl z-20 flex flex-col p-4 gap-2">
        {/* Header Profile */}
        <div className="mb-8 px-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-surface-container overflow-hidden shrink-0 border border-white/20 flex items-center justify-center">
            <span className="material-symbols-outlined text-[24px] text-primary">person</span>
          </div>
          <div>
            <h1 className="font-bold text-[16px] leading-tight font-headline text-on-primary">TechVerse</h1>
            <p className="text-[11px] text-on-primary/70">Admin Panel</p>
          </div>
        </div>

        {/* Links list */}
        <div className="flex-grow overflow-y-auto flex flex-col gap-1 pr-1">
          <Link
            href="/admin/dashboard"
            className={`flex items-center gap-3 px-4 py-3 rounded-lg font-bold transition-all ${
              isActiveLink('/admin/dashboard')
                ? 'bg-primary-container text-on-primary-container scale-98'
                : 'text-on-primary/75 hover:text-on-primary hover:bg-primary-fixed-dim/10 hover:scale-102'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">dashboard</span>
            <span>Dashboard</span>
          </Link>

          <Link
            href="/admin/products"
            className={`flex items-center gap-3 px-4 py-3 rounded-lg font-bold transition-all ${
              isActiveLink('/admin/products') || pathname.startsWith('/admin/products/')
                ? 'bg-primary-container text-on-primary-container scale-98'
                : 'text-on-primary/75 hover:text-on-primary hover:bg-primary-fixed-dim/10 hover:scale-102'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">inventory_2</span>
            <span>Products</span>
          </Link>

          <Link
            href="/admin/categories"
            className={`flex items-center gap-3 px-4 py-3 rounded-lg font-bold transition-all ${
              isActiveLink('/admin/categories')
                ? 'bg-primary-container text-on-primary-container scale-98'
                : 'text-on-primary/75 hover:text-on-primary hover:bg-primary-fixed-dim/10 hover:scale-102'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">category</span>
            <span>Categories</span>
          </Link>

          <Link
            href="/admin/orders"
            className={`flex items-center gap-3 px-4 py-3 rounded-lg font-bold transition-all ${
              isActiveLink('/admin/orders') || pathname.startsWith('/admin/orders/')
                ? 'bg-primary-container text-on-primary-container scale-98'
                : 'text-on-primary/75 hover:text-on-primary hover:bg-primary-fixed-dim/10 hover:scale-102'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">shopping_cart</span>
            <span>Orders</span>
          </Link>

          <Link
            href="/admin/customers"
            className={`flex items-center gap-3 px-4 py-3 rounded-lg font-bold transition-all ${
              isActiveLink('/admin/customers')
                ? 'bg-primary-container text-on-primary-container scale-98'
                : 'text-on-primary/75 hover:text-on-primary hover:bg-primary-fixed-dim/10 hover:scale-102'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">group</span>
            <span>Customers</span>
          </Link>

          <Link
            href="/admin/settings"
            className={`flex items-center gap-3 px-4 py-3 rounded-lg font-bold transition-all ${
              isActiveLink('/admin/settings')
                ? 'bg-primary-container text-on-primary-container scale-98'
                : 'text-on-primary/75 hover:text-on-primary hover:bg-primary-fixed-dim/10 hover:scale-102'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">settings</span>
            <span>Settings</span>
          </Link>
        </div>

        {/* Sidebar Actions Footer */}
        <div className="mt-auto pt-4 flex flex-col gap-2">
          <Link
            href="/admin/products/add"
            className="w-full bg-secondary text-on-secondary font-bold py-3 px-4 rounded-lg hover:opacity-90 transition-opacity flex items-center justify-center gap-2 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            <span>New Product</span>
          </Link>
          <button
            onClick={logout}
            className="w-full bg-primary-container/20 text-on-primary hover:bg-status-error hover:text-white font-bold py-2.5 px-4 rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">logout</span>
            <span>Sign Out</span>
          </button>
        </div>
      </nav>

      {/* Main Panel Content Wrapper */}
      <div className="flex-grow ml-64 flex flex-col h-screen overflow-hidden">
        
        {/* Admin TopBar */}
        <header className="h-16 bg-white border-b border-outline-variant/30 flex justify-between items-center px-8 shrink-0 shadow-xs">
          <div className="font-bold text-[18px] md:text-[20px] text-primary font-headline">
            TechVerse Admin Dashboard
          </div>
          
          <div className="flex items-center gap-5">
            <Link 
              href="/" 
              className="text-[12px] font-bold text-secondary border border-secondary/35 rounded-full py-1.5 px-4 hover:bg-surface-container transition-all flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-[15px]">open_in_new</span>
              Live Shop
            </Link>

            <div className="flex items-center gap-2 text-text-secondary select-none">
              <span className="material-symbols-outlined text-[20px]">account_circle</span>
              <span className="font-bold text-[13px] text-text-primary">{user.name}</span>
            </div>
          </div>
        </header>

        {/* Content Canvas */}
        <main className="flex-1 overflow-y-auto p-8 bg-surface-container-low">
          {children}
        </main>
      </div>

    </div>
  );
};
