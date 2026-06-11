"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import axios from 'axios';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { ProductCard } from '@/components/ProductCard';
import { Product, Category } from '@/types/product';

export default function Home() {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

  // Carousel Slides
  const slides = [
    {
      title: "Huge savings on\nOLED TVs",
      subtitle: "Experience stunning contrast and vibrant colors with our latest range of premium OLED displays. Up to £300 off selected models.",
      badge: "Limited Time Offer",
      tag: "Save £300",
      icon: "tv",
      link: "/category/tvs",
    },
    {
      title: "Supercharged\nMacBook Air M3",
      subtitle: "Super thin. Super fast. Supercharged by the M3 processor. Get all-day battery life and incredible Liquid Retina screens.",
      badge: "New Release",
      tag: "Free Shipping",
      icon: "laptop_mac",
      link: "/category/laptops",
    },
    {
      title: "Sony PlayStation 5\nConsoles In Stock",
      subtitle: "Lightning-fast SSD speed and complete immersive haptic feedback. Get yours with free next-day dispatch today.",
      badge: "In Stock Now",
      tag: "Hot item",
      icon: "sports_esports",
      link: "/category/gaming",
    }
  ];

  useEffect(() => {
    // Auto-advance carousel
    const interval = setInterval(() => {
      setCarouselIndex((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const prodRes = await axios.get(`${API_URL}/products?isFeatured=true`);
        if (prodRes.data.success) {
          setFeaturedProducts(prodRes.data.products);
        }

        const catRes = await axios.get(`${API_URL}/categories`);
        if (catRes.data.success) {
          setCategories(catRes.data.categories);
        }
      } catch (error) {
        console.error('Error fetching homepage data:', error);
      }
      setLoading(false);
    };
    fetchData();
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-grow">
        {/* Trust Info Strip */}
        <section className="bg-surface-container py-4 border-b border-outline-variant/30 select-none">
          <div className="max-w-[1280px] mx-auto px-6 md:px-10 grid grid-cols-2 md:grid-cols-4 gap-4 text-text-secondary">
            <div className="flex items-center space-x-3">
              <span className="material-symbols-outlined text-primary text-[24px]">local_shipping</span>
              <span className="text-[12px] font-bold">Free Delivery Available</span>
            </div>
            <div className="flex items-center space-x-3">
              <span className="material-symbols-outlined text-primary text-[24px]">price_check</span>
              <span className="text-[12px] font-bold">Price Match Promise</span>
            </div>
            <div className="flex items-center space-x-3">
              <span className="material-symbols-outlined text-primary text-[24px]">build</span>
              <span className="text-[12px] font-bold">Expert Tech Support</span>
            </div>
            <div className="flex items-center space-x-3">
              <span className="material-symbols-outlined text-primary text-[24px]">replay</span>
              <span className="text-[12px] font-bold">Easy 30-Day Returns</span>
            </div>
          </div>
        </section>

        {/* Hero Carousel */}
        <section className="relative bg-gradient-to-r from-primary to-primary-container text-on-primary overflow-hidden h-[420px] md:h-[500px] flex items-center select-none">
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white to-transparent"></div>
          
          <div className="relative z-10 max-w-[1280px] mx-auto px-6 md:px-10 w-full grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            {/* Left slide info */}
            <div className="transition-all duration-500 transform animate-fadeIn">
              <span className="inline-block bg-secondary text-on-secondary text-[12px] font-bold px-3 py-1 rounded-full mb-4">
                {slides[carouselIndex].badge}
              </span>
              <h1 className="text-[32px] md:text-[48px] font-extrabold leading-tight mb-4 font-headline whitespace-pre-line">
                {slides[carouselIndex].title}
              </h1>
              <p className="text-[15px] md:text-[17px] leading-relaxed mb-8 opacity-90 max-w-md font-body">
                {slides[carouselIndex].subtitle}
              </p>
              <Link 
                href={slides[carouselIndex].link} 
                className="bg-on-primary text-primary px-8 py-3.5 rounded-lg font-bold hover:bg-surface-container hover:scale-105 transition-all shadow-lg text-[14px] inline-block"
              >
                Shop Now
              </Link>
            </div>

            {/* Right Abstract image block */}
            <div className="hidden md:block">
              <div className="w-full aspect-video bg-white/10 rounded-xl border border-white/20 shadow-2xl flex items-center justify-center relative backdrop-blur-md">
                <span className="material-symbols-outlined text-[80px] text-white/50">
                  {slides[carouselIndex].icon}
                </span>
                <div className="absolute bottom-4 right-4 bg-white text-primary px-4 py-2 rounded-lg font-bold shadow-lg text-[14px]">
                  {slides[carouselIndex].tag}
                </div>
              </div>
            </div>
          </div>

          {/* Dots Indicator */}
          <div className="absolute bottom-6 left-0 right-0 flex justify-center space-x-2.5 z-20">
            {slides.map((_, i) => (
              <button
                key={i}
                onClick={() => setCarouselIndex(i)}
                className={`h-2.5 rounded-full transition-all cursor-pointer ${
                  carouselIndex === i ? 'w-8 bg-white' : 'w-2.5 bg-white/50 hover:bg-white'
                }`}
              />
            ))}
          </div>
        </section>

        {/* Circular Categories List */}
        <section className="py-16 max-w-[1280px] mx-auto px-6 select-none">
          <h2 className="text-[24px] font-extrabold text-center mb-10 font-headline text-text-primary">
            Shop Deals by Category
          </h2>
          
          <div className="flex overflow-x-auto pb-4 gap-6 justify-start md:justify-center snap-x scrollbar-none">
            {categories.map((cat) => (
              <Link 
                key={cat._id}
                href={`/category/${cat.slug}`}
                className="flex flex-col items-center group min-w-[100px] snap-center"
              >
                <div className="w-24 h-24 rounded-full bg-surface-container flex items-center justify-center mb-3 group-hover:bg-primary group-hover:text-on-primary transition-colors shadow-sm group-hover:shadow-md overflow-hidden relative border border-outline-variant/30">
                  {cat.image ? (
                    <img 
                      src={cat.image} 
                      alt={cat.name} 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                  ) : (
                    <span className="material-symbols-outlined text-[36px] text-primary group-hover:text-on-primary">
                      devices
                    </span>
                  )}
                </div>
                <span className="text-[13px] font-bold text-text-primary text-center group-hover:text-primary transition-colors">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Featured Products Grid */}
        <section className="bg-surface-container/30 py-16 border-t border-outline-variant/10">
          <div className="max-w-[1280px] mx-auto px-6 md:px-10">
            <div className="flex justify-between items-end mb-10">
              <div>
                <span className="text-[12px] font-bold text-secondary uppercase tracking-wider block mb-1">
                  Customer Favorites
                </span>
                <h2 className="text-[24px] md:text-[28px] font-extrabold text-primary font-headline">
                  Trending Now
                </h2>
              </div>
              <Link 
                href="/category/all" 
                className="text-secondary font-bold hover:underline flex items-center text-[14px]"
              >
                View All 
                <span className="material-symbols-outlined ml-1 text-[16px]">arrow_forward</span>
              </Link>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="bg-white rounded-xl p-4 h-[350px] animate-pulse border border-outline-variant/20 flex flex-col gap-4">
                    <div className="bg-surface-container-low rounded-lg aspect-square w-full" />
                    <div className="h-4 bg-surface-container w-1/3 rounded" />
                    <div className="h-6 bg-surface-container w-3/4 rounded" />
                    <div className="mt-auto h-10 bg-surface-container rounded-lg" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {featuredProducts.slice(0, 8).map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Newsletter Signup Banner */}
        <section className="bg-primary text-on-primary py-16 border-t border-primary-container relative overflow-hidden select-none">
          <div className="absolute inset-0 opacity-5 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white to-transparent"></div>
          <div className="max-w-3xl mx-auto px-6 text-center relative z-10">
            <span className="material-symbols-outlined text-[48px] mb-4 text-secondary-fixed animate-bounce">mail</span>
            <h2 className="text-[24px] md:text-[32px] font-extrabold leading-tight mb-4 font-headline">
              Get tech news &amp; exclusive deals
            </h2>
            <p className="text-[15px] md:text-[17px] mb-8 opacity-90 leading-relaxed max-w-lg mx-auto">
              Sign up to the TechVerse newsletters and receive £10 off your first purchase over £100.
            </p>
            
            <form 
              onSubmit={(e) => e.preventDefault()} 
              className="flex flex-col sm:flex-row gap-4 justify-center"
            >
              <input
                type="email"
                placeholder="Enter your email address"
                required
                className="w-full sm:w-96 bg-white text-text-primary rounded-lg py-3.5 px-4 focus:ring-2 focus:ring-secondary outline-none border-none text-[14px]"
              />
              <button
                type="submit"
                className="bg-secondary text-on-secondary py-3.5 px-8 rounded-lg font-bold hover:opacity-95 transition-opacity whitespace-nowrap text-[14px] cursor-pointer"
              >
                Sign Up
              </button>
            </form>
            <p className="text-[12px] mt-4 opacity-75">
              By subscribing, you agree to our Terms &amp; Privacy Policy. Opt-out at any time.
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
