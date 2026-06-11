"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';

import { Product } from '@/types/product';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart, isInCart } = useCart();
  const [adding, setAdding] = useState(false);

  const price = product.price;
  const discountPrice = product.discountPrice || 0;
  const hasDiscount = discountPrice > 0;
  const activePrice = hasDiscount ? discountPrice : price;
  const savings = hasDiscount ? price - discountPrice : 0;

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault(); // Stop navigating to product detail
    setAdding(true);
    await addToCart(product, 1);
    setTimeout(() => setAdding(false), 800);
  };

  // Render Stars
  const renderStars = (rating: number) => {
    const stars = [];
    const floorRating = Math.floor(rating);
    for (let i = 1; i <= 5; i++) {
      if (i <= floorRating) {
        stars.push(
          <span key={i} className="material-symbols-outlined text-[14px] text-status-warning icon-fill">
            star
          </span>
        );
      } else if (i - 0.5 <= rating) {
        stars.push(
          <span key={i} className="material-symbols-outlined text-[14px] text-status-warning">
            star_half
          </span>
        );
      } else {
        stars.push(
          <span key={i} className="material-symbols-outlined text-[14px] text-outline-variant">
            star
          </span>
        );
      }
    }
    return stars;
  };

  // Image handler to support fallback
  const getProductImage = () => {
    if (product.images && product.images[0]) {
      return product.images[0];
    }
    return 'https://images.unsplash.com/photo-1546868871-7041f2a55e12';
  };

  return (
    <div className="bg-surface-lowest rounded-xl p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col h-full border border-outline-variant/30 group">
      <Link href={`/product/${product._id}`} className="block flex-grow">
        {/* Image Box */}
        <div className="relative aspect-square bg-surface-container-low rounded-lg mb-4 flex items-center justify-center overflow-hidden">
          <img
            src={getProductImage()}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          {hasDiscount && (
            <div className="absolute top-2 left-2 bg-secondary text-on-secondary text-[11px] font-bold px-2 py-1 rounded-full z-10 shadow-sm">
              Save £{savings}
            </div>
          )}
          {product.stock <= 0 && (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center text-white font-bold text-[14px] uppercase z-10 backdrop-blur-xs">
              Out Of Stock
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex flex-col">
          <span className="text-[12px] font-semibold text-outline uppercase tracking-wider mb-1">
            {product.brand}
          </span>
          <h3 className="text-[15px] font-bold text-text-primary mb-2 line-clamp-2 min-h-[44px] group-hover:text-primary transition-colors">
            {product.name}
          </h3>

          {/* Rating */}
          <div className="flex items-center space-x-1 mb-2">
            {renderStars(product.rating)}
            <span className="text-[11px] text-text-secondary font-medium ml-1">
              ({product.numReviews})
            </span>
          </div>

          {/* Price */}
          <div className="flex items-end gap-2 mb-4 mt-2">
            <span className="text-[18px] md:text-[20px] font-bold text-primary font-headline">
              £{activePrice.toFixed(2)}
            </span>
            {hasDiscount && (
              <span className="text-[13px] text-text-secondary line-through mb-0.5">
                £{price.toFixed(2)}
              </span>
            )}
          </div>
        </div>
      </Link>

      {/* Action Add Button */}
      <button
        onClick={handleAddToCart}
        disabled={product.stock <= 0 || adding}
        className={`w-full py-2.5 rounded-lg text-[13px] font-bold cursor-pointer transition-all flex items-center justify-center gap-2 ${
          product.stock <= 0
            ? 'bg-outline-variant/30 text-outline cursor-not-allowed'
            : adding
            ? 'bg-status-success text-white scale-98'
            : isInCart(product._id)
            ? 'bg-primary-container text-white hover:opacity-90'
            : 'bg-secondary text-on-secondary hover:bg-secondary-fixed-dim hover:text-on-secondary-fixed'
        }`}
      >
        <span className="material-symbols-outlined text-[18px]">
          {adding ? 'check' : isInCart(product._id) ? 'done_all' : 'add_shopping_cart'}
        </span>
        {product.stock <= 0
          ? 'Out of Stock'
          : adding
          ? 'Added!'
          : isInCart(product._id)
          ? 'In Basket'
          : 'Add to Basket'}
      </button>
    </div>
  );
};
