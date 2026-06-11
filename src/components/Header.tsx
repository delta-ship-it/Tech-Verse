"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import axios from 'axios';

interface Category {
  _id: string;
  name: string;
  slug: string;
}

export const Header: React.FC = () => {
  const router = useRouter();
  const { user, logout, isAdmin } = useAuth();
  const { cartCount, wishlistItems } = useCart();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [showSearch, setShowSearch] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await axios.get(`${API_URL}/categories`);
        if (res.data.success) {
          // Limit to first 5 for visual layout comfort
          setCategories(res.data.categories.slice(0, 5));
        }
      } catch (error) {
        console.error('Error fetching categories in header:', error);
      }
    };
    fetchCategories();
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/category/all?keyword=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <header className="w-full sticky top-0 z-50 shadow-md select-none">
      {/* Top Announcement Strip */}
      <div className="bg-primary text-on-primary py-2 text-center text-[12px] font-medium overflow-hidden w-full relative h-[36px] flex items-center justify-center">
        <div className="scrolling-text space-x-8 flex shrink-0">
          <span>⚡ Free delivery on all orders over £50</span>
          <span>|</span>
          <span>💎 Premium hardware with Price Match promise</span>
          <span>|</span>
          <span>💳 Spread the cost with flexible 0% interest credit options</span>
        </div>
      </div>

      {/* Utility Nav */}
      <div className="bg-surface-container border-b border-outline-variant hidden md:block">
        <div className="max-w-[1280px] mx-auto px-10 py-1.5 flex justify-end space-x-6 text-[12px] font-semibold text-text-secondary">
          <Link href="/support" className="hover:text-primary transition-colors">Help & Support</Link>
          {isAdmin && (
            <Link href="/admin/dashboard" className="text-secondary font-bold hover:opacity-80 transition-opacity">
              ⚡ Admin Panel
            </Link>
          )}
          <Link href="/orders" className="hover:text-primary transition-colors">Track Order</Link>
        </div>
      </div>

      {/* Main NavBar */}
      <div className="bg-primary px-4 md:px-10 py-4 max-w-full flex items-center justify-between gap-4 text-on-primary">
        {/* Logo */}
        <Link href="/" className="text-[24px] md:text-[32px] font-extrabold tracking-tight hover:opacity-90 shrink-0 select-none">
          TechVerse
        </Link>

        {/* Search Input Bar (Desktop) */}
        <form onSubmit={handleSearchSubmit} className="flex-grow max-w-xl mx-4 hidden md:flex items-center bg-white rounded-lg p-1">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search for products, brands, or tech specs..."
            className="w-full bg-transparent border-none focus:ring-0 text-text-primary py-2 px-4 placeholder-outline outline-none text-[14px]"
          />
          <button type="submit" className="bg-primary text-on-primary p-2 rounded-lg hover:opacity-90 transition-opacity cursor-pointer">
            <span className="material-symbols-outlined block text-[20px]">search</span>
          </button>
        </form>

        {/* Actions Indicators Group */}
        <div className="flex items-center space-x-6 text-on-primary">
          {/* Mobile Search Toggle */}
          <button onClick={() => setShowSearch(!showSearch)} className="md:hidden hover:text-secondary-fixed transition-colors">
            <span className="material-symbols-outlined block">search</span>
          </button>

          <Link href="/support" className="hover:text-secondary-fixed transition-colors flex flex-col items-center">
            <span className="material-symbols-outlined block">location_on</span>
            <span className="text-[12px] font-medium hidden md:block mt-1">Store</span>
          </Link>

          {/* Account Dropdown */}
          <div className="relative">
            <button 
              onClick={() => setDropdownOpen(!dropdownOpen)} 
              className="hover:text-secondary-fixed transition-colors flex flex-col items-center outline-none"
            >
              <span className="material-symbols-outlined block">person</span>
              <span className="text-[12px] font-medium hidden md:block mt-1 truncate max-w-[80px]">
                {user ? user.name.split(' ')[0] : 'Account'}
              </span>
            </button>
            {dropdownOpen && (
              <div className="absolute right-0 mt-3 w-48 bg-white rounded-lg shadow-xl py-2 z-30 text-text-primary border border-outline-variant">
                {user ? (
                  <>
                    <div className="px-4 py-2 border-b border-outline-variant font-bold text-[14px]">
                      Hello, {user.name}
                    </div>
                    <Link 
                      href="/profile" 
                      onClick={() => setDropdownOpen(false)}
                      className="block px-4 py-2.5 hover:bg-surface-container text-[14px] hover:text-primary transition-colors"
                    >
                      My Profile
                    </Link>
                    <Link 
                      href="/orders" 
                      onClick={() => setDropdownOpen(false)}
                      className="block px-4 py-2.5 hover:bg-surface-container text-[14px] hover:text-primary transition-colors"
                    >
                      My Orders
                    </Link>
                    {isAdmin && (
                      <Link 
                        href="/admin/dashboard" 
                        onClick={() => setDropdownOpen(false)}
                        className="block px-4 py-2.5 hover:bg-surface-container text-[14px] text-secondary font-bold border-t border-outline-variant transition-colors"
                      >
                        Admin Dashboard
                      </Link>
                    )}
                    <button 
                      onClick={() => {
                        setDropdownOpen(false);
                        logout();
                      }}
                      className="w-full text-left block px-4 py-2.5 text-status-error hover:bg-surface-container text-[14px] transition-colors border-t border-outline-variant"
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link 
                      href="/login" 
                      onClick={() => setDropdownOpen(false)}
                      className="block px-4 py-2.5 hover:bg-surface-container text-[14px] font-bold text-primary transition-colors"
                    >
                      Sign In
                    </Link>
                    <Link 
                      href="/register" 
                      onClick={() => setDropdownOpen(false)}
                      className="block px-4 py-2.5 hover:bg-surface-container text-[14px] transition-colors"
                    >
                      Create Account
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>

          <Link href="/wishlist" className="hover:text-secondary-fixed transition-colors flex flex-col items-center relative">
            <span className="material-symbols-outlined block">favorite</span>
            <span className="text-[12px] font-medium hidden md:block mt-1">Saved</span>
            {wishlistItems.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-secondary text-on-secondary text-[10px] rounded-full h-4 w-4 flex items-center justify-center font-bold">
                {wishlistItems.length}
              </span>
            )}
          </Link>

          <Link href="/cart" className="hover:text-secondary-fixed transition-colors flex flex-col items-center relative">
            <span className="material-symbols-outlined block">shopping_basket</span>
            <span className="text-[12px] font-medium hidden md:block mt-1">Basket</span>
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-secondary text-on-secondary text-[10px] rounded-full h-4 w-4 flex items-center justify-center font-bold animate-pulse">
                {cartCount}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* Mobile Search Bar Expansion */}
      {showSearch && (
        <form onSubmit={handleSearchSubmit} className="md:hidden bg-primary px-4 pb-4 flex">
          <div className="w-full flex items-center bg-white rounded-lg p-1">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products..."
              className="w-full bg-transparent border-none focus:ring-0 text-text-primary py-2 px-3 outline-none text-[14px]"
            />
            <button type="submit" className="bg-primary text-on-primary p-2 rounded-lg">
              <span className="material-symbols-outlined block text-[18px]">search</span>
            </button>
          </div>
        </form>
      )}

      {/* Sticky Category MegaMenu Bar */}
      <nav className="bg-primary-container border-t border-primary-fixed-dim/20">
        <ul className="flex items-center justify-center space-x-6 md:space-x-8 max-w-[1280px] mx-auto px-4 overflow-x-auto scrollbar-none whitespace-nowrap">
          <li>
            <Link 
              href="/category/all" 
              className="text-[13px] md:text-[14px] font-bold text-on-primary-container opacity-90 py-3 block hover:text-secondary-container transition-colors border-b-2 border-transparent hover:border-secondary-container"
            >
              All Tech
            </Link>
          </li>
          {categories.map((cat) => (
            <li key={cat._id}>
              <Link 
                href={`/category/${cat.slug}`}
                className="text-[13px] md:text-[14px] font-bold text-on-primary-container opacity-90 py-3 block hover:text-secondary-container transition-colors border-b-2 border-transparent hover:border-secondary-container"
              >
                {cat.name}
              </Link>
            </li>
          ))}
          <li>
            <Link 
              href="/category/gaming" 
              className="text-[13px] md:text-[14px] font-bold text-on-primary-container opacity-90 py-3 block hover:text-secondary-container transition-colors border-b-2 border-transparent hover:border-secondary-container"
            >
              Gaming
            </Link>
          </li>
          <li>
            <Link 
              href="/category/audio" 
              className="text-[13px] md:text-[14px] font-bold text-on-primary-container opacity-90 py-3 block hover:text-secondary-container transition-colors border-b-2 border-transparent hover:border-secondary-container"
            >
              Audio
            </Link>
          </li>
        </ul>
      </nav>
    </header>
  );
};
