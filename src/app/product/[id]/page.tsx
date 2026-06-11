"use client";

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import axios from 'axios';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { ProductCard } from '@/components/ProductCard';
import { useCart } from '@/context/CartContext';

import { Product, Spec } from '@/types/product';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { id } = params;

  const { addToCart, isInCart, addToWishlist, isInWishlist, removeFromWishlist } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState('');
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`${API_URL}/products/${id}`);
        if (res.data.success) {
          const prod = res.data.product as Product;
          setProduct(prod);
          if (prod.images && prod.images[0]) {
            setActiveImage(prod.images[0]);
          }

          // Fetch related items from same category
          const categoryId = typeof prod.category === 'object' && prod.category ? prod.category._id : prod.category;
          const relatedRes = await axios.get(`${API_URL}/products?category=${categoryId}&pageSize=4`);
          if (relatedRes.data.success) {
            // Filter out current product
            const filtered = relatedRes.data.products.filter((p: Product) => p._id !== prod._id);
            setRelated(filtered);
          }
        }
      } catch (error) {
        console.error('Error fetching product details:', error);
      }
      setLoading(false);
    };

    if (id) {
      fetchProduct();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-grow max-w-[1280px] mx-auto px-4 md:px-10 py-16 w-full flex flex-col gap-10">
          <div className="flex flex-col md:flex-row gap-10 animate-pulse">
            <div className="w-full md:w-1/2 aspect-square bg-surface-container-low rounded-xl" />
            <div className="w-full md:w-1/2 space-y-6">
              <div className="h-6 bg-surface-container w-1/4 rounded" />
              <div className="h-10 bg-surface-container w-3/4 rounded" />
              <div className="h-4 bg-surface-container w-1/3 rounded" />
              <div className="h-8 bg-surface-container w-1/2 rounded" />
              <div className="h-24 bg-surface-container rounded" />
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-grow max-w-[1280px] mx-auto px-4 py-32 text-center select-none">
          <span className="material-symbols-outlined text-[64px] text-outline-variant mb-4">error</span>
          <h2 className="text-[24px] font-extrabold text-primary mb-2">Product Not Found</h2>
          <p className="text-[14px] text-text-secondary mb-6">
            The product you are trying to view does not exist or has been removed.
          </p>
          <button 
            onClick={() => router.push('/')}
            className="bg-primary text-on-primary py-2.5 px-6 rounded-lg text-[13px] font-bold"
          >
            Back to Home
          </button>
        </main>
        <Footer />
      </div>
    );
  }

  const price = product.price;
  const discountPrice = product.discountPrice || 0;
  const hasDiscount = discountPrice > 0;
  const activePrice = hasDiscount ? discountPrice : price;
  const savings = hasDiscount ? price - discountPrice : 0;

  const handleAddToCart = async () => {
    setAdding(true);
    await addToCart(product, quantity);
    setTimeout(() => setAdding(false), 800);
  };

  const handleWishlistToggle = () => {
    if (isInWishlist(product._id)) {
      removeFromWishlist(product._id);
    } else {
      addToWishlist(product);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-grow max-w-[1280px] mx-auto px-4 md:px-10 py-10 w-full">
        {/* Breadcrumb utility */}
        <div className="mb-6 text-[12px] font-bold text-text-secondary select-none">
          <Link href="/" className="hover:text-primary">Home</Link>
          <span className="mx-2">/</span>
          <Link href="/category/all" className="hover:text-primary">Catalogue</Link>
          <span className="mx-2">/</span>
          <span className="text-primary truncate">{product.name}</span>
        </div>

        {/* Product Details Section */}
        <div className="bg-white border border-outline-variant/30 rounded-2xl p-6 md:p-8 shadow-sm flex flex-col md:flex-row gap-10">
          
          {/* Left Column Image Gallery */}
          <div className="w-full md:w-1/2 flex flex-col gap-4 shrink-0 select-none">
            <div className="aspect-square bg-surface-container-low rounded-xl overflow-hidden flex items-center justify-center border border-outline-variant/20 relative">
              <img
                src={activeImage || 'https://images.unsplash.com/photo-1546868871-7041f2a55e12'}
                alt={product.name}
                className="w-full h-full object-cover"
              />
              {hasDiscount && (
                <div className="absolute top-4 left-4 bg-secondary text-on-secondary font-bold text-[12px] px-3 py-1 rounded-full z-10 shadow">
                  Save £{savings.toFixed(2)}
                </div>
              )}
            </div>
            {/* Gallery Thumbnails */}
            {product.images && product.images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-none">
                {product.images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImage(img)}
                    className={`w-20 h-20 bg-surface-container-low rounded-lg overflow-hidden border cursor-pointer shrink-0 ${
                      activeImage === img ? 'border-primary ring-2 ring-primary/20' : 'border-outline-variant/30 hover:border-outline'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column Specifications and Actions */}
          <div className="flex-grow flex flex-col justify-between">
            <div>
              <span className="text-[12px] font-bold text-secondary uppercase tracking-widest block mb-1">
                {product.brand}
              </span>
              <h1 className="text-[24px] md:text-[32px] font-extrabold text-primary leading-tight font-headline mb-3">
                {product.name}
              </h1>

              {/* Ratings */}
              <div className="flex items-center space-x-1 mb-6 border-b border-outline-variant/20 pb-4 select-none">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <span 
                    key={idx} 
                    className={`material-symbols-outlined text-[16px] ${
                      idx < Math.floor(product.rating) ? 'text-status-warning icon-fill' : 'text-outline-variant'
                    }`}
                  >
                    star
                  </span>
                ))}
                <span className="text-[13px] text-text-primary font-bold ml-2">
                  {product.rating.toFixed(1)}
                </span>
                <span className="text-[13px] text-text-secondary font-medium ml-1">
                  ({product.numReviews} Customer Reviews)
                </span>
              </div>

              {/* Pricing Box */}
              <div className="mb-6">
                <div className="flex items-end gap-3 select-none">
                  <span className="text-[32px] md:text-[36px] font-extrabold text-primary font-headline">
                    £{activePrice.toFixed(2)}
                  </span>
                  {hasDiscount && (
                    <span className="text-[16px] text-text-secondary line-through mb-1.5">
                      £{price.toFixed(2)}
                    </span>
                  )}
                </div>
                <div className="mt-2 flex items-center space-x-2 select-none">
                  <span className={`h-2.5 w-2.5 rounded-full inline-block ${
                    product.stock > 10 
                      ? 'bg-status-success' 
                      : product.stock > 0 
                      ? 'bg-status-warning' 
                      : 'bg-status-error'
                  }`} />
                  <span className="text-[13px] font-bold text-text-primary">
                    {product.stock > 10 
                      ? 'In Stock' 
                      : product.stock > 0 
                      ? `Only ${product.stock} items left!` 
                      : 'Out of Stock'}
                  </span>
                </div>
              </div>

              {/* Description */}
              <p className="text-[14px] leading-relaxed text-text-secondary mb-8">
                {product.description}
              </p>
            </div>

            {/* Actions panel */}
            <div className="border-t border-outline-variant/20 pt-6">
              {product.stock > 0 ? (
                <div className="flex flex-col sm:flex-row items-center gap-4 select-none">
                  {/* Quantity picker */}
                  <div className="flex items-center bg-surface-container rounded-lg border border-outline-variant/20 h-12 w-32 shrink-0">
                    <button
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="w-10 h-full flex items-center justify-center text-text-primary hover:text-primary font-bold cursor-pointer"
                    >
                      -
                    </button>
                    <span className="flex-1 text-center text-[14px] font-bold text-text-primary">
                      {quantity}
                    </span>
                    <button
                      onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                      className="w-10 h-full flex items-center justify-center text-text-primary hover:text-primary font-bold cursor-pointer"
                    >
                      +
                    </button>
                  </div>

                  {/* Add Button */}
                  <button
                    onClick={handleAddToCart}
                    disabled={adding}
                    className={`flex-1 h-12 rounded-lg font-bold text-[14px] flex items-center justify-center gap-2 cursor-pointer transition-all ${
                      adding 
                        ? 'bg-status-success text-white' 
                        : 'bg-secondary text-on-secondary hover:bg-secondary-fixed-dim hover:text-on-secondary-fixed'
                    }`}
                  >
                    <span className="material-symbols-outlined">add_shopping_cart</span>
                    {adding ? 'Adding...' : 'Add to Basket'}
                  </button>

                  {/* Wishlist toggle */}
                  <button
                    onClick={handleWishlistToggle}
                    className={`h-12 w-12 border rounded-lg flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                      isInWishlist(product._id)
                        ? 'border-status-error text-status-error bg-status-error/5 hover:bg-status-error/10'
                        : 'border-outline-variant text-text-secondary hover:border-outline hover:text-primary'
                    }`}
                  >
                    <span className={`material-symbols-outlined ${isInWishlist(product._id) ? 'icon-fill' : ''}`}>
                      favorite
                    </span>
                  </button>
                </div>
              ) : (
                <button
                  disabled
                  className="w-full bg-outline-variant/20 text-outline py-3.5 rounded-lg text-[14px] font-bold cursor-not-allowed text-center select-none"
                >
                  Out of Stock
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Specifications Tab Table */}
        {product.specifications && product.specifications.length > 0 && (
          <div className="mt-12 bg-white border border-outline-variant/30 rounded-2xl p-6 md:p-8 shadow-sm">
            <h3 className="text-[18px] md:text-[20px] font-extrabold text-primary mb-6 font-headline border-b border-outline-variant/20 pb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-[20px]">assignment</span>
              Technical Specifications
            </h3>
            <div className="overflow-hidden rounded-xl border border-outline-variant/20 max-w-2xl">
              <table className="w-full text-left border-collapse text-[13px] md:text-[14px]">
                <tbody>
                  {product.specifications.map((spec, i) => (
                    <tr 
                      key={spec._id || i}
                      className={`border-b border-outline-variant/10 ${
                        i % 2 === 0 ? 'bg-surface-container-low/30' : 'bg-white'
                      }`}
                    >
                      <td className="p-4 font-bold text-text-primary w-1/3 border-r border-outline-variant/10">
                        {spec.key}
                      </td>
                      <td className="p-4 text-text-secondary">
                        {spec.value}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Related Products Section */}
        {related.length > 0 && (
          <section className="mt-16">
            <h3 className="text-[20px] md:text-[24px] font-extrabold text-primary mb-8 font-headline">
              You Might Also Like
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {related.slice(0, 4).map((item) => (
                <ProductCard key={item._id} product={item} />
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
