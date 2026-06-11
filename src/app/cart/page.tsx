"use client";

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';

export default function CartPage() {
  const router = useRouter();
  const { user } = useAuth();
  const {
    cartItems,
    cartTotal,
    cartSavings,
    updateCartQty,
    removeFromCart,
    clearCart,
  } = useCart();

  const shippingPrice = cartTotal > 50 || cartTotal === 0 ? 0 : 9.99;
  const taxPrice = Math.round(cartTotal * 0.2 * 100) / 100; // 20% VAT calculated inside
  const grandTotal = cartTotal + shippingPrice;

  const handleCheckoutRedirect = () => {
    if (user) {
      router.push('/checkout');
    } else {
      router.push('/login?redirect=/checkout&message=Please login or create an account to continue checkout.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-grow max-w-[1280px] mx-auto px-4 md:px-10 py-10 w-full select-none">
        <h1 className="text-[28px] md:text-[36px] font-extrabold text-primary mb-8 font-headline">
          Your Shopping Basket
        </h1>

        {cartItems.length === 0 ? (
          <div className="bg-white border border-outline-variant/30 rounded-2xl p-16 text-center max-w-lg mx-auto shadow-sm flex flex-col items-center mt-10">
            <span className="material-symbols-outlined text-[72px] text-outline-variant mb-4">shopping_cart_off</span>
            <h2 className="font-extrabold text-[20px] text-primary mb-2">Your Basket is Empty</h2>
            <p className="text-[14px] text-text-secondary mb-8 max-w-xs leading-relaxed">
              Looks like you haven't added any premium electronics to your basket yet. Explore our latest catalogue today.
            </p>
            <Link
              href="/category/all"
              className="bg-primary text-on-primary py-3.5 px-8 rounded-lg text-[13px] font-bold hover:opacity-90 transition-opacity"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-8">
            
            {/* Left Box: Itemized Table */}
            <div className="flex-grow bg-white border border-outline-variant/30 rounded-2xl p-6 shadow-sm">
              <div className="flex justify-between items-center mb-6 border-b border-outline-variant/20 pb-4">
                <h3 className="font-extrabold text-[16px] text-primary">
                  Items ({cartItems.reduce((acc, i) => acc + i.quantity, 0)})
                </h3>
                <button
                  onClick={clearCart}
                  className="text-[12px] font-bold text-status-error hover:underline cursor-pointer flex items-center gap-1"
                >
                  <span className="material-symbols-outlined text-[15px]">delete_sweep</span>
                  Clear Basket
                </button>
              </div>

              {/* Items List */}
              <div className="space-y-6">
                {cartItems.map((item) => {
                  const productPrice = item.product.discountPrice && item.product.discountPrice > 0 
                    ? item.product.discountPrice 
                    : item.product.price;
                  const itemSubtotal = productPrice * item.quantity;

                  return (
                    <div
                      key={item.product._id}
                      className="flex flex-col sm:flex-row items-center gap-4 border-b border-outline-variant/10 pb-6 last:border-b-0 last:pb-0"
                    >
                      {/* Product Thumbnail */}
                      <Link 
                        href={`/product/${item.product._id}`}
                        className="w-24 h-24 bg-surface-container-low rounded-lg overflow-hidden shrink-0 border border-outline-variant/20 flex items-center justify-center"
                      >
                        <img
                          src={item.product.images && item.product.images[0] ? item.product.images[0] : 'https://images.unsplash.com/photo-1546868871-7041f2a55e12'}
                          alt={item.product.name}
                          className="w-full h-full object-cover"
                        />
                      </Link>

                      {/* Title & Brand */}
                      <div className="flex-grow text-center sm:text-left">
                        <span className="text-[11px] font-bold text-secondary uppercase tracking-widest block mb-0.5">
                          {item.product.brand}
                        </span>
                        <Link
                          href={`/product/${item.product._id}`}
                          className="text-[14px] font-bold text-text-primary hover:text-primary transition-colors line-clamp-2"
                        >
                          {item.product.name}
                        </Link>
                        <div className="text-[12px] text-text-secondary mt-1 flex items-center justify-center sm:justify-start space-x-2">
                          <span>Unit Price:</span>
                          <span className="font-bold text-text-primary">£{productPrice.toFixed(2)}</span>
                          {item.product.discountPrice && item.product.discountPrice > 0 && (
                            <span className="line-through text-outline-variant">£{item.product.price.toFixed(2)}</span>
                          )}
                        </div>
                      </div>

                      {/* Quantity Selector */}
                      <div className="flex items-center bg-surface-container rounded-lg border border-outline-variant/20 h-10 w-28 shrink-0 select-none">
                        <button
                          onClick={() => updateCartQty(item.product._id, item.quantity - 1)}
                          className="w-8 h-full flex items-center justify-center text-text-primary hover:text-primary font-bold cursor-pointer"
                        >
                          -
                        </button>
                        <span className="flex-1 text-center text-[13px] font-bold text-text-primary">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateCartQty(item.product._id, item.quantity + 1)}
                          className="w-8 h-full flex items-center justify-center text-text-primary hover:text-primary font-bold cursor-pointer"
                        >
                          +
                        </button>
                      </div>

                      {/* Subtotal */}
                      <div className="w-24 text-center sm:text-right shrink-0">
                        <span className="text-[16px] font-extrabold text-primary font-headline block">
                          £{itemSubtotal.toFixed(2)}
                        </span>
                      </div>

                      {/* Delete */}
                      <button
                        onClick={() => removeFromCart(item.product._id)}
                        className="text-text-secondary hover:text-status-error p-1 transition-colors cursor-pointer shrink-0"
                      >
                        <span className="material-symbols-outlined text-[20px]">delete</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Box: Sidebar Summary */}
            <aside className="w-full lg:w-96 shrink-0 bg-white border border-outline-variant/30 rounded-2xl p-6 h-fit shadow-sm">
              <h3 className="font-extrabold text-[18px] text-primary mb-6 font-headline border-b border-outline-variant/20 pb-4">
                Order Summary
              </h3>

              <div className="space-y-4 text-[13px] md:text-[14px]">
                <div className="flex justify-between text-text-secondary">
                  <span>Basket Subtotal</span>
                  <span className="font-bold text-text-primary">£{cartTotal.toFixed(2)}</span>
                </div>
                {cartSavings > 0 && (
                  <div className="flex justify-between text-status-success font-bold">
                    <span>Total Discount Savings</span>
                    <span>-£{cartSavings.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-text-secondary">
                  <span>Standard Delivery</span>
                  <span className="font-bold text-text-primary">
                    {shippingPrice === 0 ? 'FREE' : `£${shippingPrice.toFixed(2)}`}
                  </span>
                </div>
                <div className="flex justify-between text-text-secondary text-[12px]">
                  <span>VAT Included (20%)</span>
                  <span>£{taxPrice.toFixed(2)}</span>
                </div>

                <div className="border-t border-outline-variant/20 pt-4 flex justify-between items-end mb-6">
                  <span className="text-[14px] font-bold text-text-primary">Grand Total</span>
                  <span className="text-[22px] md:text-[24px] font-extrabold text-primary font-headline leading-none">
                    £{grandTotal.toFixed(2)}
                  </span>
                </div>

                {/* Checkout Trigger button */}
                <button
                  onClick={handleCheckoutRedirect}
                  className="w-full bg-secondary text-on-secondary py-3.5 rounded-lg text-[14px] font-bold hover:bg-secondary-fixed-dim hover:text-on-secondary-fixed transition-all cursor-pointer shadow flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined text-[18px]">lock</span>
                  Proceed to Secure Checkout
                </button>

                <div className="text-[11px] text-text-secondary text-center mt-4">
                  We accept Visa, Mastercard, AMEX, and Stripe secure checkout.
                </div>
              </div>
            </aside>

          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
