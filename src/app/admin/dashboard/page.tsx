"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import axios from 'axios';
import { AdminLayout } from '@/components/AdminLayout';
import { useAuth } from '@/context/AuthContext';

interface Stats {
  totalRevenue: number;
  totalOrders: number;
  totalProducts: number;
  totalUsers: number;
}

interface Order {
  _id: string;
  createdAt: string;
  totalPrice: number;
  paymentStatus: string;
  orderStatus: string;
  user: {
    name: string;
    email: string;
  };
}

interface LowStockProduct {
  _id: string;
  name: string;
  brand: string;
  stock: number;
  images: string[];
}

export default function AdminDashboardPage() {
  const { token } = useAuth();
  const [stats, setStats] = useState<Stats>({ totalRevenue: 0, totalOrders: 0, totalProducts: 0, totalUsers: 0 });
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [lowStock, setLowStock] = useState<LowStockProduct[]>([]);
  const [loading, setLoading] = useState(true);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!token) return;
      try {
        const res = await axios.get(`${API_URL}/admin/dashboard`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.data.success) {
          setStats(res.data.stats);
          setRecentOrders(res.data.recentOrders);
          setLowStock(res.data.lowStockProducts);
        }
      } catch (error) {
        console.error('Error fetching admin dashboard stats:', error);
      }
      setLoading(false);
    };

    if (token) {
      fetchDashboardData();
    }
  }, [token]);

  const getOrderStatusStyle = (status: string) => {
    switch (status) {
      case 'delivered':
        return 'bg-status-success/20 text-status-success';
      case 'shipped':
        return 'bg-secondary-fixed text-on-secondary-fixed';
      case 'processing':
        return 'bg-surface-container-highest text-on-surface';
      case 'pending':
        return 'bg-surface-container text-text-secondary';
      case 'cancelled':
        return 'bg-status-error/15 text-status-error';
      default:
        return 'bg-surface-container text-text-secondary';
    }
  };

  return (
    <AdminLayout>
      {loading ? (
        <div className="flex items-center justify-center h-full">
          <div className="h-10 w-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="space-y-8 select-none">
          
          {/* Top Row Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* Sales Card */}
            <div className="bg-white border border-outline-variant/30 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow hover:scale-102 duration-200">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <p className="text-[12px] font-bold text-text-secondary uppercase tracking-wider">Total Sales</p>
                  <h3 className="text-[22px] md:text-[24px] font-extrabold text-primary font-headline mt-1">
                    £{stats.totalRevenue.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </h3>
                </div>
                <div className="p-3 bg-primary-container/10 rounded-lg text-primary">
                  <span className="material-symbols-outlined block">payments</span>
                </div>
              </div>
              <div className="flex items-center text-status-success text-[12px] font-bold">
                <span className="material-symbols-outlined text-[16px] mr-1">trending_up</span>
                <span>+12.5% from last month</span>
              </div>
            </div>

            {/* Orders Card */}
            <div className="bg-white border border-outline-variant/30 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow hover:scale-102 duration-200">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <p className="text-[12px] font-bold text-text-secondary uppercase tracking-wider">Total Orders</p>
                  <h3 className="text-[22px] md:text-[24px] font-extrabold text-primary font-headline mt-1">
                    {stats.totalOrders}
                  </h3>
                </div>
                <div className="p-3 bg-secondary-container/20 rounded-lg text-secondary">
                  <span className="material-symbols-outlined block">shopping_bag</span>
                </div>
              </div>
              <div className="flex items-center text-status-success text-[12px] font-bold">
                <span className="material-symbols-outlined text-[16px] mr-1">trending_up</span>
                <span>+8.2% from last month</span>
              </div>
            </div>

            {/* Products Card */}
            <div className="bg-white border border-outline-variant/30 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow hover:scale-102 duration-200">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <p className="text-[12px] font-bold text-text-secondary uppercase tracking-wider">Total Products</p>
                  <h3 className="text-[22px] md:text-[24px] font-extrabold text-primary font-headline mt-1">
                    {stats.totalProducts}
                  </h3>
                </div>
                <div className="p-3 bg-surface-container-high rounded-lg text-on-surface">
                  <span className="material-symbols-outlined block">inventory</span>
                </div>
              </div>
              <div className="flex items-center text-text-secondary text-[12px] font-medium">
                <span className="material-symbols-outlined text-[16px] mr-1">sync</span>
                <span>Updated just now</span>
              </div>
            </div>

            {/* Customers Card */}
            <div className="bg-white border border-outline-variant/30 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow hover:scale-102 duration-200">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <p className="text-[12px] font-bold text-text-secondary uppercase tracking-wider">Total Customers</p>
                  <h3 className="text-[22px] md:text-[24px] font-extrabold text-primary font-headline mt-1">
                    {stats.totalUsers}
                  </h3>
                </div>
                <div className="p-3 bg-tertiary-container/10 rounded-lg text-primary">
                  <span className="material-symbols-outlined block">group</span>
                </div>
              </div>
              <div className="flex items-center text-status-success text-[12px] font-bold">
                <span className="material-symbols-outlined text-[16px] mr-1">trending_up</span>
                <span>+24.1% from last month</span>
              </div>
            </div>

          </div>

          {/* Middle Row Chart & SVG Area */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Revenue Chart Area */}
            <div className="lg:col-span-2 bg-white border border-outline-variant/30 rounded-xl p-6 shadow-sm flex flex-col justify-between">
              <div className="flex justify-between items-center mb-6">
                <h2 className="font-extrabold text-[16px] md:text-[18px] text-primary font-headline">Revenue Overview</h2>
                <select defaultValue="Last 30 Days" className="bg-surface-container text-text-primary border-none rounded-lg text-[12px] font-bold py-2 px-3 focus:ring-1 focus:ring-primary outline-none">
                  <option>Last 30 Days</option>
                  <option>Last 7 Days</option>
                  <option>This Year</option>
                </select>
              </div>
              
              {/* SVG Area Chart */}
              <div className="h-[260px] w-full relative">
                <svg height="100%" preserveAspectRatio="none" viewBox="0 0 800 260" width="100%">
                  <defs>
                    <linearGradient id="area-gradient" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="#2e0052" stopOpacity="0.2" />
                      <stop offset="100%" stopColor="#2e0052" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  {/* Grid Lines */}
                  <line stroke="#cec3d3" strokeDasharray="4" strokeWidth="1" x1="0" x2="800" y1="40" y2="40" />
                  <line stroke="#cec3d3" strokeDasharray="4" strokeWidth="1" x1="0" x2="800" y1="100" y2="100" />
                  <line stroke="#cec3d3" strokeDasharray="4" strokeWidth="1" x1="0" x2="800" y1="160" y2="160" />
                  <line stroke="#cec3d3" strokeWidth="1" x1="0" x2="800" y1="220" y2="220" />
                  {/* Area */}
                  <path className="chart-area" d="M0,220 L0,180 L120,130 L240,150 L360,90 L480,110 L600,40 L720,70 L800,50 L800,220 Z" />
                  {/* Line */}
                  <path className="chart-line" d="M0,180 L120,130 L240,150 L360,90 L480,110 L600,40 L720,70 L800,50" />
                  {/* Data Points */}
                  <circle cx="120" cy="130" fill="#ffffff" r="4" stroke="#2e0052" strokeWidth="2" />
                  <circle cx="360" cy="90" fill="#ffffff" r="4" stroke="#2e0052" strokeWidth="2" />
                  <circle cx="600" cy="40" fill="#ffffff" r="4" stroke="#2e0052" strokeWidth="2" />
                  <circle cx="720" cy="70" fill="#ffffff" r="4" stroke="#2e0052" strokeWidth="2" />
                </svg>
                {/* Axes labels */}
                <div className="absolute bottom-0 w-full flex justify-between text-[11px] font-bold text-text-secondary mt-2 px-2 translate-y-5">
                  <span>Week 1</span>
                  <span>Week 2</span>
                  <span>Week 3</span>
                  <span>Week 4</span>
                </div>
              </div>
            </div>

            {/* Quick Actions sidebar panel */}
            <div className="bg-white border border-outline-variant/30 rounded-xl p-6 shadow-sm flex flex-col justify-between">
              <h2 className="font-extrabold text-[16px] md:text-[18px] text-primary font-headline mb-4">Quick Shortcuts</h2>
              <div className="space-y-4 flex-grow">
                <Link
                  href="/admin/products/add"
                  className="w-full flex items-center justify-between p-4 bg-surface-container rounded-lg hover:bg-surface-container-high transition-colors group cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary text-on-primary rounded-md flex">
                      <span className="material-symbols-outlined text-[18px]">add_circle</span>
                    </div>
                    <span className="font-bold text-[13px] text-text-primary">Add New Product</span>
                  </div>
                  <span className="material-symbols-outlined text-text-secondary group-hover:text-primary transition-colors text-[18px]">arrow_forward</span>
                </Link>

                <Link
                  href="/admin/categories"
                  className="w-full flex items-center justify-between p-4 bg-surface-container rounded-lg hover:bg-surface-container-high transition-colors group cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-secondary text-on-secondary rounded-md flex">
                      <span className="material-symbols-outlined text-[18px]">category</span>
                    </div>
                    <span className="font-bold text-[13px] text-text-primary">Manage Categories</span>
                  </div>
                  <span className="material-symbols-outlined text-text-secondary group-hover:text-secondary transition-colors text-[18px]">arrow_forward</span>
                </Link>

                <Link
                  href="/admin/orders"
                  className="w-full flex items-center justify-between p-4 bg-surface-container rounded-lg hover:bg-surface-container-high transition-colors group cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-secondary-container text-on-secondary-fixed rounded-md flex">
                      <span className="material-symbols-outlined text-[18px]">shopping_cart</span>
                    </div>
                    <span className="font-bold text-[13px] text-text-primary">Customer Orders</span>
                  </div>
                  <span className="material-symbols-outlined text-text-secondary group-hover:text-secondary-container transition-colors text-[18px]">arrow_forward</span>
                </Link>
              </div>
            </div>

          </div>

          {/* Bottom Row Tables & Alerts */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Recent Orders Table */}
            <div className="lg:col-span-2 bg-white border border-outline-variant/30 rounded-xl shadow-sm overflow-hidden flex flex-col justify-between">
              <div className="p-6 border-b border-outline-variant/20 flex justify-between items-center">
                <h2 className="font-extrabold text-[16px] md:text-[18px] text-primary font-headline">Recent Orders</h2>
                <Link href="/admin/orders" className="text-secondary font-bold text-[12px] hover:underline">View All</Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-surface-container-low border-b border-outline-variant/20 text-[11px] font-bold text-text-secondary uppercase tracking-wider">
                      <th className="p-4">Order ID</th>
                      <th className="p-4">Customer</th>
                      <th className="p-4">Date</th>
                      <th className="p-4">Amount</th>
                      <th className="p-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="text-[13px]">
                    {recentOrders.map((order) => (
                      <tr 
                        key={order._id}
                        className="border-b border-outline-variant/10 hover:bg-surface-container-low transition-colors"
                      >
                        <td className="p-4 font-bold text-primary font-mono">{order._id.substring(0, 10)}...</td>
                        <td className="p-4 font-semibold text-text-primary">{order.user ? order.user.name : 'Guest Customer'}</td>
                        <td className="p-4 text-text-secondary">
                          {new Date(order.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                        </td>
                        <td className="p-4 font-bold text-text-primary">£{order.totalPrice.toFixed(2)}</td>
                        <td className="p-4">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${getOrderStatusStyle(order.orderStatus)}`}>
                            {order.orderStatus}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Low Stock Alerts column */}
            <div className="bg-white border border-outline-variant/30 rounded-xl shadow-sm flex flex-col justify-between border-l-4 border-l-status-warning">
              <div className="p-6 border-b border-outline-variant/20 flex items-center gap-2">
                <span className="material-symbols-outlined text-status-warning block">warning</span>
                <h2 className="font-extrabold text-[16px] md:text-[18px] text-primary font-headline">Low Stock Alerts</h2>
              </div>
              <div className="p-4 space-y-4 overflow-y-auto flex-grow max-h-[220px]">
                {lowStock.length === 0 ? (
                  <p className="text-[13px] text-text-secondary text-center py-8">All items fully stocked!</p>
                ) : (
                  lowStock.map((prod) => (
                    <div 
                      key={prod._id}
                      className="flex items-center justify-between p-3 bg-surface-container rounded-lg border border-outline-variant/10 text-[12px] md:text-[13px]"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-white rounded overflow-hidden shrink-0 border border-outline-variant/10 flex items-center justify-center">
                          <img src={prod.images[0]} alt="" className="w-full h-full object-cover" />
                        </div>
                        <div>
                          <h4 className="font-bold text-text-primary truncate max-w-[120px]">{prod.name}</h4>
                          <p className="text-text-secondary text-[11px]">{prod.brand}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-status-error block">{prod.stock} left</span>
                        <Link href={`/admin/products`} className="text-[11px] font-bold text-primary hover:underline">Restock</Link>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>

        </div>
      )}
    </AdminLayout>
  );
}
