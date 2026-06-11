"use client";

import React from 'react';
import Link from 'next/link';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-primary text-on-primary border-t border-primary-container shrink-0 select-none">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-8 px-6 md:px-10 py-16 max-w-[1280px] mx-auto">
        {/* Info Column */}
        <div className="col-span-2 md:col-span-1 mb-8 md:mb-0">
          <Link href="/" className="text-[24px] font-extrabold text-on-primary block mb-4">
            TechVerse
          </Link>
          <p className="text-[14px] leading-relaxed opacity-80 mb-6">
            Your premium destination for the latest in cutting-edge computing hardware, smart home grids, active audio, and luxury displays.
          </p>
          <div className="flex space-x-4">
            <a href="#" className="opacity-80 hover:text-secondary-container transition-all hover:scale-110">
              <span className="material-symbols-outlined text-[20px]">language</span>
            </a>
            <a href="#" className="opacity-80 hover:text-secondary-container transition-all hover:scale-110">
              <span className="material-symbols-outlined text-[20px]">share</span>
            </a>
          </div>
        </div>

        {/* Column 1 */}
        <div>
          <h3 className="font-bold text-[16px] mb-4 text-secondary-fixed">Customer Services</h3>
          <ul className="space-y-3 text-[13px] opacity-80">
            <li><Link href="/support" className="hover:text-secondary-fixed-dim hover:underline transition-all">Help Center</Link></li>
            <li><Link href="/orders" className="hover:text-secondary-fixed-dim hover:underline transition-all">Track Order</Link></li>
            <li><Link href="/support" className="hover:text-secondary-fixed-dim hover:underline transition-all">Delivery Info</Link></li>
            <li><Link href="/support" className="hover:text-secondary-fixed-dim hover:underline transition-all">Easy Returns</Link></li>
          </ul>
        </div>

        {/* Column 2 */}
        <div>
          <h3 className="font-bold text-[16px] mb-4 text-secondary-fixed">Shopping</h3>
          <ul className="space-y-3 text-[13px] opacity-80">
            <li><Link href="/category/all" className="hover:text-secondary-fixed-dim hover:underline transition-all">Price Match</Link></li>
            <li><Link href="/category/all" className="hover:text-secondary-fixed-dim hover:underline transition-all">Eco Recycling</Link></li>
            <li><Link href="/category/all" className="hover:text-secondary-fixed-dim hover:underline transition-all">Buying Guides</Link></li>
            <li><Link href="/category/all" className="hover:text-secondary-fixed-dim hover:underline transition-all">Gift Vouchers</Link></li>
          </ul>
        </div>

        {/* Column 3 */}
        <div>
          <h3 className="font-bold text-[16px] mb-4 text-secondary-fixed">About Us</h3>
          <ul className="space-y-3 text-[13px] opacity-80">
            <li><a href="#" className="hover:text-secondary-fixed-dim hover:underline transition-all">Corporate Site</a></li>
            <li><a href="#" className="hover:text-secondary-fixed-dim hover:underline transition-all">Tech Careers</a></li>
            <li><a href="#" className="hover:text-secondary-fixed-dim hover:underline transition-all">Affiliate Program</a></li>
            <li><Link href="/support" className="hover:text-secondary-fixed-dim hover:underline transition-all">Store Locator</Link></li>
          </ul>
        </div>
      </div>

      {/* Copyright Bar */}
      <div className="bg-primary-container py-5 text-center text-[12px] text-on-primary opacity-80 border-t border-outline-variant/10">
        <div className="max-w-[1280px] mx-auto px-6">
          © {new Date().getFullYear()} TechVerse Electronics. All rights reserved. Registered in England & Wales.
        </div>
      </div>
    </footer>
  );
};
