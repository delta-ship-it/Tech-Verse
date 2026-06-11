"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import axios from 'axios';
import { AdminLayout } from '@/components/AdminLayout';
import { useAuth } from '@/context/AuthContext';

interface Product {
  _id: string;
  name: string;
  brand: string;
  price: number;
  discountPrice?: number;
  stock: number;
  status: string;
  images: string[];
}

export default function AdminProductsPage() {
  const { token } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/products?pageSize=100`); // Fetch all
      if (res.data.success) {
        setProducts(res.data.products);
      }
    } catch (error) {
      console.error('Error fetching admin products:', error);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleDeleteProduct = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this product? This action is permanent.')) return;
    setSuccessMsg('');
    setErrorMsg('');
    try {
      const res = await axios.delete(`${API_URL}/products/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data.success) {
        setSuccessMsg('Product deleted successfully!');
        setProducts(products.filter((p) => p._id !== id));
      }
    } catch (error: any) {
      const msg = error.response?.data?.message || 'Failed to delete product.';
      setErrorMsg(msg);
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6 select-none">
        
        {/* Header Actions */}
        <div className="flex justify-between items-center border-b border-outline-variant/30 pb-5">
          <div>
            <span className="text-[12px] font-bold text-secondary uppercase tracking-widest block mb-1">Catalog Admin</span>
            <h1 className="text-[28px] font-extrabold text-primary font-headline">Manage Products</h1>
          </div>
          <Link
            href="/admin/products/add"
            className="bg-secondary text-on-secondary font-bold py-2.5 px-6 rounded-lg text-[13px] hover:opacity-95 transition-opacity shadow flex items-center gap-2 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            Add New Product
          </Link>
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

        {/* Products Table container */}
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="h-10 w-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : products.length === 0 ? (
          <div className="bg-white border border-outline-variant/30 rounded-2xl p-16 text-center shadow-sm flex flex-col items-center">
            <span className="material-symbols-outlined text-[64px] text-outline-variant mb-4">inventory</span>
            <h3 className="font-extrabold text-[20px] text-primary mb-2">No Products in Database</h3>
            <p className="text-[14px] text-text-secondary max-w-sm mb-6">
              Looks like your product catalog is completely empty. Seed the database or add your first product now.
            </p>
          </div>
        ) : (
          <div className="bg-white border border-outline-variant/30 rounded-2xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-container-low border-b border-outline-variant/20 text-[11px] font-bold text-text-secondary uppercase tracking-wider">
                    <th className="p-4">Product Info</th>
                    <th className="p-4">Brand</th>
                    <th className="p-4">Base Price</th>
                    <th className="p-4">Active Price</th>
                    <th className="p-4">Stock</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="text-[13px]">
                  {products.map((prod) => {
                    const price = prod.price;
                    const discount = prod.discountPrice || 0;
                    const hasDiscount = discount > 0;
                    const activePrice = hasDiscount ? discount : price;

                    return (
                      <tr 
                        key={prod._id}
                        className="border-b border-outline-variant/10 hover:bg-surface-container-low transition-colors"
                      >
                        {/* Image & Title */}
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-surface-container rounded overflow-hidden shrink-0 border border-outline-variant/10 flex items-center justify-center">
                              <img src={prod.images[0]} alt="" className="w-full h-full object-cover" />
                            </div>
                            <span className="font-bold text-text-primary max-w-xs block truncate" title={prod.name}>
                              {prod.name}
                            </span>
                          </div>
                        </td>
                        
                        <td className="p-4 text-text-secondary font-semibold">{prod.brand}</td>
                        <td className="p-4 text-text-secondary">£{price.toFixed(2)}</td>
                        <td className="p-4 font-bold text-primary">£{activePrice.toFixed(2)}</td>
                        
                        {/* Stock status indicator */}
                        <td className="p-4">
                          <span className={`font-bold ${
                            prod.stock <= 5 ? 'text-status-error' : prod.stock <= 10 ? 'text-status-warning' : 'text-text-primary'
                          }`}>
                            {prod.stock} items
                          </span>
                        </td>

                        <td className="p-4">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            prod.status === 'active' ? 'bg-status-success/20 text-status-success' : 'bg-surface-container text-outline'
                          }`}>
                            {prod.status}
                          </span>
                        </td>

                        {/* Edit / Delete Actions */}
                        <td className="p-4 text-right">
                          <div className="flex justify-end gap-3 select-none">
                            <Link
                              href={`/admin/products/edit/${prod._id}`}
                              className="text-secondary hover:text-primary p-1.5 transition-colors cursor-pointer flex items-center justify-center border border-outline-variant/20 rounded-md hover:bg-surface-container"
                              title="Edit Details"
                            >
                              <span className="material-symbols-outlined text-[18px]">edit</span>
                            </Link>
                            <button
                              onClick={() => handleDeleteProduct(prod._id)}
                              className="text-status-error hover:bg-status-error/5 p-1.5 transition-colors cursor-pointer flex items-center justify-center border border-status-error/25 rounded-md"
                              title="Delete Product"
                            >
                              <span className="material-symbols-outlined text-[18px]">delete</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>
    </AdminLayout>
  );
}
