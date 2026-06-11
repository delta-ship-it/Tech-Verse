"use client";

import React, { useState, useEffect, Suspense } from 'react';
import { useParams, useSearchParams, useRouter } from 'next/navigation';
import axios from 'axios';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { ProductCard } from '@/components/ProductCard';
import { Product, Category } from '@/types/product';

function CategoryContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();

  const slug = params.slug as string;
  const keywordParam = searchParams.get('keyword') || '';

  const [products, setProducts] = useState<Product[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [currentCategoryName, setCurrentCategoryName] = useState('All Tech');
  
  // Filter states
  const [selectedBrand, setSelectedBrand] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [minRating, setMinRating] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  
  // Mobile responsive filter trigger
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await axios.get(`${API_URL}/categories`);
        if (res.data.success) {
          setCategories(res.data.categories);
          const found = res.data.categories.find((c: Category) => c.slug === slug);
          if (found) {
            setCurrentCategoryName(found.name);
          } else if (slug === 'all') {
            setCurrentCategoryName('All Tech');
          }
        }
      } catch (error) {
        console.error('Error fetching categories in listing:', error);
      }
    };
    fetchCategories();
  }, [slug]);

  // Fetch products with active filters
  const fetchProducts = async () => {
    setLoading(true);
    try {
      let url = `${API_URL}/products?page=${page}&pageSize=6&sort=${sortBy}`;
      
      if (slug !== 'all') {
        url += `&category=${slug}`;
      }
      if (keywordParam) {
        url += `&keyword=${encodeURIComponent(keywordParam)}`;
      }
      if (selectedBrand) {
        url += `&brand=${encodeURIComponent(selectedBrand)}`;
      }
      if (minPrice) {
        url += `&minPrice=${minPrice}`;
      }
      if (maxPrice) {
        url += `&maxPrice=${maxPrice}`;
      }
      if (minRating) {
        url += `&rating=${minRating}`;
      }

      const res = await axios.get(url);
      if (res.data.success) {
        setProducts(res.data.products);
        setTotalPages(res.data.pages);
        setBrands(res.data.brands || []);
      }
    } catch (error) {
      console.error('Error loading filter products:', error);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchProducts();
  }, [slug, keywordParam, selectedBrand, minRating, sortBy, page]);

  const handlePriceApply = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchProducts();
  };

  const handleResetFilters = () => {
    setSelectedBrand('');
    setMinPrice('');
    setMaxPrice('');
    setMinRating('');
    setSortBy('newest');
    setPage(1);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-grow max-w-[1280px] mx-auto px-4 md:px-10 py-10 w-full">
        {/* Banner Title */}
        <div className="mb-8 border-b border-outline-variant/30 pb-5">
          <span className="text-[12px] font-bold text-secondary uppercase tracking-widest block mb-1">
            Browse Catalogue
          </span>
          <h1 className="text-[28px] md:text-[36px] font-extrabold text-primary font-headline">
            {keywordParam ? `Search Results for "${keywordParam}"` : currentCategoryName}
          </h1>
          <p className="text-[14px] text-text-secondary mt-1">
            Showing {products.length} premium hardware devices matching your selections.
          </p>
        </div>

        {/* Filters and Grid layout */}
        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Left Column: Filters (Desktop View) */}
          <aside className="hidden lg:block w-64 shrink-0 bg-white border border-outline-variant/30 rounded-xl p-6 h-fit shadow-sm">
            <div className="flex justify-between items-center mb-6 border-b border-outline-variant/20 pb-4">
              <h3 className="font-bold text-[16px] text-primary flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]">filter_alt</span>
                Filters
              </h3>
              <button 
                onClick={handleResetFilters}
                className="text-[12px] font-bold text-status-error hover:underline cursor-pointer"
              >
                Clear All
              </button>
            </div>

            {/* Brands Filter */}
            <div className="mb-6">
              <h4 className="font-bold text-[14px] text-text-primary mb-3">Brands</h4>
              <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
                <label className="flex items-center gap-2 text-[13px] text-text-secondary cursor-pointer hover:text-primary">
                  <input
                    type="radio"
                    checked={selectedBrand === ''}
                    onChange={() => { setSelectedBrand(''); setPage(1); }}
                    className="text-primary focus:ring-primary h-4 w-4 border-outline-variant rounded-full"
                  />
                  <span>All Brands</span>
                </label>
                {brands.map((b) => (
                  <label key={b} className="flex items-center gap-2 text-[13px] text-text-secondary cursor-pointer hover:text-primary">
                    <input
                      type="radio"
                      checked={selectedBrand === b}
                      onChange={() => { setSelectedBrand(b); setPage(1); }}
                      className="text-primary focus:ring-primary h-4 w-4 border-outline-variant rounded-full"
                    />
                    <span>{b}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Price Filter */}
            <div className="mb-6 border-t border-outline-variant/10 pt-5">
              <h4 className="font-bold text-[14px] text-text-primary mb-3">Price Range</h4>
              <form onSubmit={handlePriceApply} className="space-y-3">
                <div className="flex gap-2 items-center">
                  <input
                    type="number"
                    placeholder="Min"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    className="w-full bg-surface-container rounded-lg py-2 px-3 outline-none text-[13px] border-none text-text-primary focus:ring-1 focus:ring-primary"
                  />
                  <span className="text-text-secondary text-[12px]">-</span>
                  <input
                    type="number"
                    placeholder="Max"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="w-full bg-surface-container rounded-lg py-2 px-3 outline-none text-[13px] border-none text-text-primary focus:ring-1 focus:ring-primary"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-primary text-on-primary py-2 rounded-lg text-[12px] font-bold hover:opacity-90 transition-opacity cursor-pointer"
                >
                  Apply Prices
                </button>
              </form>
            </div>

            {/* Star Rating Filter */}
            <div className="border-t border-outline-variant/10 pt-5">
              <h4 className="font-bold text-[14px] text-text-primary mb-3">Customer Rating</h4>
              <div className="space-y-2">
                {[4, 3, 2].map((stars) => (
                  <button
                    key={stars}
                    onClick={() => { setMinRating(stars.toString()); setPage(1); }}
                    className={`w-full flex items-center justify-between text-[13px] p-1.5 rounded-lg transition-colors cursor-pointer hover:bg-surface-container ${
                      minRating === stars.toString() ? 'bg-surface-container font-bold text-primary' : 'text-text-secondary'
                    }`}
                  >
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <span 
                          key={idx} 
                          className={`material-symbols-outlined text-[13px] ${
                            idx < stars ? 'text-status-warning icon-fill' : 'text-outline-variant'
                          }`}
                        >
                          star
                        </span>
                      ))}
                      <span className="ml-1">&amp; Up</span>
                    </div>
                    <span className="material-symbols-outlined text-[16px]">chevron_right</span>
                  </button>
                ))}
                <button
                  onClick={() => { setMinRating(''); setPage(1); }}
                  className={`w-full flex items-center text-[13px] p-1.5 rounded-lg transition-colors cursor-pointer hover:bg-surface-container ${
                    minRating === '' ? 'bg-surface-container font-bold text-primary' : 'text-text-secondary'
                  }`}
                >
                  All Ratings
                </button>
              </div>
            </div>
          </aside>

          {/* Right Column: Listing Grid */}
          <div className="flex-grow">
            
            {/* Header filters & sort */}
            <div className="flex justify-between items-center mb-6 bg-white border border-outline-variant/20 rounded-xl p-4 shadow-sm select-none">
              {/* Mobile Filter Button */}
              <button
                onClick={() => setShowMobileFilters(true)}
                className="lg:hidden bg-primary text-on-primary py-2.5 px-4 rounded-lg text-[13px] font-bold flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-[18px]">filter_alt</span>
                Filters
              </button>

              <div className="text-[13px] text-text-secondary font-medium hidden md:block">
                Showing {products.length} products
              </div>

              {/* Sorting Selector */}
              <div className="flex items-center space-x-2 shrink-0">
                <span className="text-[13px] font-bold text-text-secondary">Sort:</span>
                <select
                  value={sortBy}
                  onChange={(e) => { setSortBy(e.target.value); setPage(1); }}
                  className="bg-surface-container text-text-primary border-none rounded-lg text-[13px] font-bold py-2.5 px-4 focus:ring-1 focus:ring-primary outline-none"
                >
                  <option value="newest">New Releases</option>
                  <option value="priceAsc">Price: Low to High</option>
                  <option value="priceDesc">Price: High to Low</option>
                  <option value="ratingDesc">Rating: High to Low</option>
                </select>
              </div>
            </div>

            {/* Active Products display */}
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="bg-white rounded-xl p-4 h-[350px] animate-pulse border border-outline-variant/20 flex flex-col gap-4">
                    <div className="bg-surface-container-low rounded-lg aspect-square w-full" />
                    <div className="h-4 bg-surface-container w-1/3 rounded" />
                    <div className="h-6 bg-surface-container w-3/4 rounded" />
                    <div className="mt-auto h-10 bg-surface-container rounded-lg" />
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="bg-white rounded-xl border border-outline-variant/20 p-16 text-center select-none shadow-sm flex flex-col items-center">
                <span className="material-symbols-outlined text-[64px] text-outline-variant mb-4">search_off</span>
                <h3 className="font-extrabold text-[20px] text-primary mb-2">No Matching Products</h3>
                <p className="text-[14px] text-text-secondary max-w-sm mb-6 leading-relaxed">
                  We couldn't find any products matching your specific filters. Try expanding your parameters or clearing the filters entirely.
                </p>
                <button
                  onClick={handleResetFilters}
                  className="bg-primary text-on-primary py-2.5 px-6 rounded-lg text-[13px] font-bold hover:opacity-90 transition-opacity cursor-pointer"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {products.map((product) => (
                    <ProductCard key={product._id} product={product} />
                  ))}
                </div>

                {/* Pagination Controls */}
                {totalPages > 1 && (
                  <div className="flex justify-center items-center space-x-2.5 mt-12 select-none">
                    <button
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page === 1}
                      className={`h-9 px-4 rounded-lg text-[13px] font-bold border transition-colors flex items-center justify-center gap-1 ${
                        page === 1
                          ? 'border-outline-variant/30 text-outline cursor-not-allowed'
                          : 'border-outline-variant text-primary hover:bg-surface-container cursor-pointer'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[16px]">chevron_left</span>
                      Prev
                    </button>
                    {Array.from({ length: totalPages }).map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => setPage(idx + 1)}
                        className={`h-9 w-9 rounded-lg text-[13px] font-bold transition-all cursor-pointer ${
                          page === idx + 1
                            ? 'bg-primary text-on-primary scale-102'
                            : 'border border-outline-variant text-text-primary hover:bg-surface-container'
                        }`}
                      >
                        {idx + 1}
                      </button>
                    ))}
                    <button
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      disabled={page === totalPages}
                      className={`h-9 px-4 rounded-lg text-[13px] font-bold border transition-colors flex items-center justify-center gap-1 ${
                        page === totalPages
                          ? 'border-outline-variant/30 text-outline cursor-not-allowed'
                          : 'border-outline-variant text-primary hover:bg-surface-container cursor-pointer'
                      }`}
                    >
                      Next
                      <span className="material-symbols-outlined text-[16px]">chevron_right</span>
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </main>

      {/* Left Column Mobile Filter drawer */}
      {showMobileFilters && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex justify-end">
          <div className="w-80 bg-white h-full p-6 overflow-y-auto flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-center mb-6 border-b border-outline-variant/20 pb-4">
                <h3 className="font-bold text-[16px] text-primary flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px]">filter_alt</span>
                  Filters
                </h3>
                <button
                  onClick={() => setShowMobileFilters(false)}
                  className="text-text-secondary hover:text-primary"
                >
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>

              {/* Brands */}
              <div className="mb-6">
                <h4 className="font-bold text-[14px] text-text-primary mb-3">Brands</h4>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-[13px] text-text-secondary cursor-pointer">
                    <input
                      type="radio"
                      checked={selectedBrand === ''}
                      onChange={() => { setSelectedBrand(''); setPage(1); }}
                      className="text-primary focus:ring-primary"
                    />
                    <span>All Brands</span>
                  </label>
                  {brands.map((b) => (
                    <label key={b} className="flex items-center gap-2 text-[13px] text-text-secondary cursor-pointer">
                      <input
                        type="radio"
                        checked={selectedBrand === b}
                        onChange={() => { setSelectedBrand(b); setPage(1); }}
                        className="text-primary focus:ring-primary"
                      />
                      <span>{b}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Price range */}
              <div className="mb-6 border-t border-outline-variant/10 pt-5">
                <h4 className="font-bold text-[14px] text-text-primary mb-3">Price Range</h4>
                <div className="flex gap-2 items-center mb-3">
                  <input
                    type="number"
                    placeholder="Min"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    className="w-full bg-surface-container rounded-lg py-2 px-3 outline-none text-[13px] border-none text-text-primary focus:ring-1 focus:ring-primary"
                  />
                  <input
                    type="number"
                    placeholder="Max"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="w-full bg-surface-container rounded-lg py-2 px-3 outline-none text-[13px] border-none text-text-primary focus:ring-1 focus:ring-primary"
                  />
                </div>
                <button
                  onClick={() => { setShowMobileFilters(false); setPage(1); fetchProducts(); }}
                  className="w-full bg-primary text-on-primary py-2.5 rounded-lg text-[13px] font-bold"
                >
                  Apply Prices
                </button>
              </div>

              {/* Ratings */}
              <div className="border-t border-outline-variant/10 pt-5">
                <h4 className="font-bold text-[14px] text-text-primary mb-3">Customer Rating</h4>
                <div className="space-y-2">
                  {[4, 3, 2].map((stars) => (
                    <button
                      key={stars}
                      onClick={() => { setMinRating(stars.toString()); setPage(1); setShowMobileFilters(false); }}
                      className={`w-full flex items-center justify-between text-[13px] p-2 rounded-lg ${
                        minRating === stars.toString() ? 'bg-surface-container font-bold text-primary' : 'text-text-secondary'
                      }`}
                    >
                      <div className="flex items-center gap-1">
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <span 
                            key={idx} 
                            className={`material-symbols-outlined text-[13px] ${
                              idx < stars ? 'text-status-warning icon-fill' : 'text-outline-variant'
                            }`}
                          >
                            star
                          </span>
                        ))}
                        <span className="ml-1">&amp; Up</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              onClick={() => { handleResetFilters(); setShowMobileFilters(false); }}
              className="w-full bg-status-error text-white py-3 rounded-lg text-[13px] font-bold mt-8"
            >
              Reset All Filters
            </button>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}

export default function CategoryPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-grow flex items-center justify-center">
          <div className="h-12 w-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </main>
        <Footer />
      </div>
    }>
      <CategoryContent />
    </Suspense>
  );
}
