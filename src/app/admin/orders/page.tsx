"use client";

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { AdminLayout } from '@/components/AdminLayout';
import { useAuth } from '@/context/AuthContext';

interface OrderItem {
  name: string;
  quantity: number;
  price: number;
  _id: string;
}

interface Order {
  _id: string;
  createdAt: string;
  totalPrice: number;
  paymentStatus: string;
  orderStatus: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  paymentMethod: string;
  user: {
    name: string;
    email: string;
  };
  shippingAddress: {
    street: string;
    city: string;
    postalCode: string;
    country: string;
  };
  orderItems: OrderItem[];
}

export default function AdminOrdersPage() {
  const { token } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/orders`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data.success) {
        setOrders(res.data.orders);
      }
    } catch (error) {
      console.error('Error fetching admin orders:', error);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (token) {
      fetchOrders();
    }
  }, [token]);

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    setSuccessMsg('');
    setErrorMsg('');
    try {
      const res = await axios.put(
        `${API_URL}/orders/${orderId}/status`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.data.success) {
        setSuccessMsg(`Order status successfully updated to ${newStatus}!`);
        setOrders(orders.map((o) => (o._id === orderId ? { ...o, orderStatus: res.data.order.orderStatus } : o)));
      }
    } catch (error: any) {
      const msg = error.response?.data?.message || 'Failed to update order status.';
      setErrorMsg(msg);
    }
  };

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
      <div className="space-y-6 select-none font-sans">
        
        {/* Header */}
        <div className="border-b border-outline-variant/30 pb-5">
          <span className="text-[12px] font-bold text-secondary uppercase tracking-widest block mb-1">Purchase Admin</span>
          <h1 className="text-[28px] font-extrabold text-primary font-headline">Manage Orders</h1>
        </div>

        {/* Notices */}
        {successMsg && (
          <div className="p-4 bg-status-success/10 border-l-4 border-status-success rounded-xl text-[13px] font-bold text-status-success flex items-start gap-2.5">
            <span className="material-symbols-outlined text-[18px]">check_circle</span>
            <span>{successMsg}</span>
          </div>
        )}
        {errorMsg && (
          <div className="p-4 bg-status-error/10 border-l-4 border-status-error rounded-xl text-[13px] font-bold text-status-error flex items-start gap-2.5">
            <span className="material-symbols-outlined text-[18px]">error</span>
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Orders Table Panel */}
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="h-10 w-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white border border-outline-variant/30 rounded-2xl p-16 text-center shadow-sm text-text-secondary">
            No customer purchases logged in the database yet.
          </div>
        ) : (
          <div className="bg-white border border-outline-variant/30 rounded-2xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-container-low border-b border-outline-variant/20 text-[11px] font-bold text-text-secondary uppercase tracking-wider">
                    <th className="p-4">Order Details</th>
                    <th className="p-4">Customer</th>
                    <th className="p-4">Shipping Dest</th>
                    <th className="p-4">Paid Total</th>
                    <th className="p-4">Payment</th>
                    <th className="p-4">Shipment Status</th>
                    <th className="p-4 text-right">Trigger Update</th>
                  </tr>
                </thead>
                <tbody className="text-[13px]">
                  {orders.map((order) => (
                    <tr 
                      key={order._id}
                      className="border-b border-outline-variant/10 hover:bg-surface-container-low transition-colors"
                    >
                      {/* ID & Date */}
                      <td className="p-4">
                        <span className="font-bold text-primary font-mono block">{order._id.substring(0, 12)}...</span>
                        <span className="text-text-secondary text-[11px] block mt-0.5">
                          {new Date(order.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </span>
                      </td>

                      {/* Customer Info */}
                      <td className="p-4">
                        <span className="font-bold text-text-primary block">{order.user ? order.user.name : 'Guest User'}</span>
                        <span className="text-text-secondary text-[11px] block mt-0.5">{order.user ? order.user.email : ''}</span>
                      </td>

                      {/* Address */}
                      <td className="p-4 text-text-secondary">
                        <span className="block truncate max-w-[150px]" title={order.shippingAddress.street}>{order.shippingAddress.street}</span>
                        <span className="block text-[11px] mt-0.5">{order.shippingAddress.city}, {order.shippingAddress.postalCode}</span>
                      </td>

                      {/* Total */}
                      <td className="p-4 font-extrabold text-primary font-headline">£{order.totalPrice.toFixed(2)}</td>

                      {/* Payment Status badge */}
                      <td className="p-4">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          order.paymentStatus === 'paid' ? 'bg-status-success/15 text-status-success' : 'bg-status-warning/15 text-status-warning'
                        }`}>
                          {order.paymentStatus}
                        </span>
                      </td>

                      {/* Order Status Badge */}
                      <td className="p-4">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${getOrderStatusStyle(order.orderStatus)}`}>
                          {order.orderStatus}
                        </span>
                      </td>

                      {/* Status Selector triggers PUT status change */}
                      <td className="p-4 text-right">
                        <select
                          value={order.orderStatus}
                          onChange={(e) => handleStatusChange(order._id, e.target.value)}
                          className="bg-surface-container text-text-primary border-none rounded-lg text-[12px] font-bold py-2 px-3 focus:ring-1 focus:ring-primary outline-none cursor-pointer"
                        >
                          <option value="pending">Pending</option>
                          <option value="processing">Processing</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>
    </AdminLayout>
  );
}
