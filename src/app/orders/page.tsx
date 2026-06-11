"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import axios from 'axios';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { useAuth } from '@/context/AuthContext';

interface OrderItem {
  product: string;
  name: string;
  quantity: number;
  price: number;
  image: string;
  _id: string;
}

interface Order {
  _id: string;
  createdAt: string;
  totalPrice: number;
  paymentStatus: 'pending' | 'paid' | 'failed';
  orderStatus: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  orderItems: OrderItem[];
}

export default function UserOrdersPage() {
  const router = useRouter();
  const { user, token, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login?redirect=/orders');
    }
  }, [user, authLoading]);

  useEffect(() => {
    const fetchOrders = async () => {
      if (!token) return;
      try {
        const res = await axios.get(`${API_URL}/orders/my`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.data.success) {
          setOrders(res.data.orders);
        }
      } catch (error) {
        console.error('Error fetching user orders:', error);
      }
      setLoading(false);
    };

    if (token) {
      fetchOrders();
    }
  }, [token]);

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'delivered':
        return 'bg-status-success/15 text-status-success';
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

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-grow flex items-center justify-center">
          <div className="h-12 w-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-grow max-w-[1280px] mx-auto px-4 md:px-10 py-10 w-full select-none">
        <h1 className="text-[28px] md:text-[36px] font-extrabold text-primary mb-8 font-headline">
          My Order History
        </h1>

        {orders.length === 0 ? (
          <div className="bg-white border border-outline-variant/30 rounded-2xl p-16 text-center max-w-lg mx-auto shadow-sm flex flex-col items-center">
            <span className="material-symbols-outlined text-[72px] text-outline-variant mb-4">receipt_long</span>
            <h2 className="font-extrabold text-[20px] text-primary mb-2">No Orders Found</h2>
            <p className="text-[14px] text-text-secondary mb-8 max-w-xs leading-relaxed">
              You haven't made any purchases with us yet. Our latest premium hardware inventory is waiting for you!
            </p>
            <Link
              href="/category/all"
              className="bg-primary text-on-primary py-3.5 px-8 rounded-lg text-[13px] font-bold hover:opacity-90 transition-opacity"
            >
              Start Browsing Catalogue
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div 
                key={order._id}
                className="bg-white border border-outline-variant/30 rounded-2xl p-6 shadow-sm flex flex-col gap-6"
              >
                {/* Header Summary */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-outline-variant/10 pb-4 text-[13px] md:text-[14px]">
                  <div className="flex gap-6 flex-wrap">
                    <div>
                      <span className="text-text-secondary block text-[11px] font-bold uppercase tracking-wider">Date Placed</span>
                      <span className="font-bold text-text-primary mt-0.5 block">
                        {new Date(order.createdAt).toLocaleDateString('en-GB', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                    <div>
                      <span className="text-text-secondary block text-[11px] font-bold uppercase tracking-wider">Total Price</span>
                      <span className="font-bold text-primary mt-0.5 block">£{order.totalPrice.toFixed(2)}</span>
                    </div>
                    <div>
                      <span className="text-text-secondary block text-[11px] font-bold uppercase tracking-wider">Order ID</span>
                      <span className="font-mono font-bold text-text-primary mt-0.5 block">{order._id}</span>
                    </div>
                  </div>
                  
                  {/* Status badges */}
                  <div className="flex gap-2">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                      order.paymentStatus === 'paid' ? 'bg-status-success/15 text-status-success' : 'bg-status-warning/15 text-status-warning'
                    }`}>
                      {order.paymentStatus === 'paid' ? 'Paid' : 'Pending Payment'}
                    </span>
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider ${getStatusStyle(order.orderStatus)}`}>
                      {order.orderStatus}
                    </span>
                  </div>
                </div>

                {/* Items List */}
                <div className="space-y-4">
                  {order.orderItems.map((item) => (
                    <div 
                      key={item._id}
                      className="flex items-center justify-between gap-4 text-[13px]"
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-14 w-14 bg-surface-container rounded-lg overflow-hidden shrink-0 border border-outline-variant/10 flex items-center justify-center">
                          <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                        </div>
                        <div>
                          <span className="font-bold text-text-primary block max-w-md line-clamp-1">{item.name}</span>
                          <span className="text-text-secondary text-[11px] mt-0.5 block">Quantity: {item.quantity}</span>
                        </div>
                      </div>
                      <span className="font-bold text-primary shrink-0">£{(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
