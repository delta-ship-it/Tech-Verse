"use client";

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { AdminLayout } from '@/components/AdminLayout';
import { useAuth } from '@/context/AuthContext';

interface Category {
  _id: string;
  name: string;
  slug: string;
  status: string;
  image?: string;
}

export default function AdminCategoriesPage() {
  const { token } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Form states
  const [name, setName] = useState('');
  const [image, setImage] = useState('');
  const [status, setStatus] = useState('active');
  const [editId, setEditId] = useState('');

  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [saving, setSaving] = useState(false);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/categories`);
      if (res.data.success) {
        setCategories(res.data.categories);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleEditClick = (cat: Category) => {
    setEditId(cat._id);
    setName(cat.name);
    setImage(cat.image || '');
    setStatus(cat.status);
    setSuccessMsg('');
    setErrorMsg('');
  };

  const handleCancelEdit = () => {
    setEditId('');
    setName('');
    setImage('');
    setStatus('active');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');
    setSaving(true);

    if (!name.trim()) {
      setErrorMsg('Category name is required.');
      setSaving(false);
      return;
    }

    try {
      if (editId) {
        // Update
        const res = await axios.put(`${API_URL}/categories/${editId}`, { name, image, status }, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.data.success) {
          setSuccessMsg('Category updated successfully!');
          setCategories(categories.map((c) => (c._id === editId ? res.data.category : c)));
          handleCancelEdit();
        }
      } else {
        // Create
        const res = await axios.post(`${API_URL}/categories`, { name, image, status }, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.data.success) {
          setSuccessMsg('Category created successfully!');
          setCategories([...categories, res.data.category]);
          setName('');
          setImage('');
          setStatus('active');
        }
      }
    } catch (error: any) {
      const msg = error.response?.data?.message || 'Error saving category details.';
      setErrorMsg(msg);
    }
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this category? All subcategory links will be severed.')) return;
    setSuccessMsg('');
    setErrorMsg('');
    try {
      const res = await axios.delete(`${API_URL}/categories/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data.success) {
        setSuccessMsg('Category removed successfully.');
        setCategories(categories.filter((c) => c._id !== id));
        if (editId === id) handleCancelEdit();
      }
    } catch (error: any) {
      const msg = error.response?.data?.message || 'Failed to remove category.';
      setErrorMsg(msg);
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6 select-none font-sans">
        
        {/* Header */}
        <div className="border-b border-outline-variant/30 pb-5">
          <span className="text-[12px] font-bold text-secondary uppercase tracking-widest block mb-1">Catalog Admin</span>
          <h1 className="text-[28px] font-extrabold text-primary font-headline">Manage Categories</h1>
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

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 text-[13px] md:text-[14px]">
          
          {/* Left Columns Add/Edit Form */}
          <div className="bg-white border border-outline-variant/30 rounded-2xl p-6 shadow-sm h-fit">
            <h3 className="font-extrabold text-[16px] text-primary font-headline border-b border-outline-variant/20 pb-3 mb-5 flex items-center gap-2">
              <span className="material-symbols-outlined text-[20px]">
                {editId ? 'edit_note' : 'add_circle'}
              </span>
              {editId ? 'Edit Category' : 'Create Category'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-[13px] font-bold text-text-primary mb-1.5 font-sans">Category Name *</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Laptops"
                  required
                  className="w-full bg-surface-container rounded-lg py-2.5 px-4 outline-none text-[13px] border border-outline-variant/20 text-text-primary focus:ring-1 focus:ring-primary focus:bg-white transition-all font-sans"
                />
              </div>

              <div>
                <label className="block text-[13px] font-bold text-text-primary mb-1.5 font-sans">Category Graphic Image URL</label>
                <input
                  type="text"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="https://example.com/category.jpg"
                  className="w-full bg-surface-container rounded-lg py-2.5 px-4 outline-none text-[13px] border border-outline-variant/20 text-text-primary focus:ring-1 focus:ring-primary focus:bg-white transition-all font-sans"
                />
              </div>

              <div>
                <label className="block text-[13px] font-bold text-text-primary mb-1.5 font-sans">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full bg-surface-container text-text-primary border-none rounded-lg text-[13px] font-bold py-2.5 px-4 focus:ring-1 focus:ring-primary outline-none"
                >
                  <option value="active">Active (Listed)</option>
                  <option value="inactive">Inactive (Muted)</option>
                </select>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 bg-secondary text-on-secondary py-2.5 rounded-lg text-[13px] font-bold hover:opacity-95 transition-opacity cursor-pointer shadow"
                >
                  {saving ? 'Saving...' : editId ? 'Save Changes' : 'Create Category'}
                </button>
                {editId && (
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="border border-outline-variant text-text-primary py-2.5 px-4 rounded-lg text-[13px] font-bold hover:bg-surface-container transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Right Columns Categories List Table */}
          <div className="lg:col-span-2 bg-white border border-outline-variant/30 rounded-2xl shadow-sm overflow-hidden flex flex-col justify-between">
            {loading ? (
              <div className="flex items-center justify-center py-16 flex-grow">
                <div className="h-10 w-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
              </div>
            ) : categories.length === 0 ? (
              <div className="p-16 text-center text-text-secondary">No categories found in database.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-surface-container-low border-b border-outline-variant/20 text-[11px] font-bold text-text-secondary uppercase tracking-wider">
                      <th className="p-4">Graphic</th>
                      <th className="p-4">Category Name</th>
                      <th className="p-4">URL Slug</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="text-[13px]">
                    {categories.map((cat) => (
                      <tr 
                        key={cat._id}
                        className={`border-b border-outline-variant/10 hover:bg-surface-container-low transition-colors ${
                          editId === cat._id ? 'bg-primary-container/5' : ''
                        }`}
                      >
                        <td className="p-4">
                          <div className="w-10 h-10 bg-surface-container rounded-full overflow-hidden shrink-0 border border-outline-variant/10 flex items-center justify-center">
                            {cat.image ? (
                              <img src={cat.image} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <span className="material-symbols-outlined text-[18px] text-primary">devices</span>
                            )}
                          </div>
                        </td>
                        <td className="p-4 font-bold text-text-primary">{cat.name}</td>
                        <td className="p-4 font-mono text-text-secondary">{cat.slug}</td>
                        <td className="p-4">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            cat.status === 'active' ? 'bg-status-success/20 text-status-success' : 'bg-surface-container text-outline'
                          }`}>
                            {cat.status}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex justify-end gap-3 select-none">
                            <button
                              onClick={() => handleEditClick(cat)}
                              className="text-secondary hover:text-primary p-1.5 transition-colors cursor-pointer flex items-center justify-center border border-outline-variant/20 rounded-md hover:bg-surface-container"
                              title="Edit Category"
                            >
                              <span className="material-symbols-outlined text-[18px]">edit</span>
                            </button>
                            <button
                              onClick={() => handleDelete(cat._id)}
                              className="text-status-error hover:bg-status-error/5 p-1.5 transition-colors cursor-pointer flex items-center justify-center border border-status-error/25 rounded-md"
                              title="Delete Category"
                            >
                              <span className="material-symbols-outlined text-[18px]">delete</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

        </div>

      </div>
    </AdminLayout>
  );
}
