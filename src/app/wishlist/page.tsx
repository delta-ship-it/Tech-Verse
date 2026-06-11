"use client";

import React from 'react';
import Link from 'next/link';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { ProductCard } from '@/components/ProductCard';
import { useCart } from '@/context/CartContext';

export default function WishlistPage() {
  const { wishlistItems, removeFromWishlist } = useCart();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-grow max-w-[1280px] mx-auto px-4 md:px-10 py-10 w-full select-none">
        <h1 className="text-[28px] md:text-[36px] font-extrabold text-primary mb-8 font-headline">
          My Saved Wishlist
        </h1>

        {wishlistItems.length === 0 ? (
          <div className="bg-white border border-outline-variant/30 rounded-2xl p-16 text-center max-w-lg mx-auto shadow-sm flex flex-col items-center mt-10">
            <span className="material-symbols-outlined text-[72px] text-outline-variant mb-4">favorite</span>
            <h2 className="font-extrabold text-[20px] text-primary mb-2">Your Wishlist is Empty</h2>
            <p className="text-[14px] text-text-secondary mb-8 max-w-xs leading-relaxed">
              You haven't saved any premium electronics items to your wishlist yet. Tap the heart icon on any product to save it here!
            </p>
            <Link
              href="/category/all"
              className="bg-primary text-on-primary py-3.5 px-8 rounded-lg text-[13px] font-bold hover:opacity-90 transition-opacity"
            >
              Explore Catalogue
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {wishlistItems.map((product) => (
              <div key={product._id} className="relative group">
                <ProductCard product={product} />
                <button
                  onClick={() => removeFromWishlist(product._id)}
                  className="absolute top-6 right-6 bg-white/90 hover:bg-white text-status-error p-1.5 rounded-full shadow border border-outline-variant/20 hover:scale-105 transition-all z-20 cursor-pointer"
                  title="Remove from Wishlist"
                >
                  <span className="material-symbols-outlined text-[18px] block">close</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
