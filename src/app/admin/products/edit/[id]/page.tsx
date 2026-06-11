"use client";

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import axios from 'axios';
import { AdminLayout } from '@/components/AdminLayout';
import { useAuth } from '@/context/AuthContext';

interface Category {
  _id: string;
  name: string;
  slug: string;
}

interface Spec {
  key: string;
  value: string;
}

export default function EditProductPage() {
  const router = useRouter();
  const { id } = useParams();
  const { token } = useAuth();

  const [categories, setCategories] = useState<Category[]>([]);
  
  // General Info
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState('');
  
  // Pricing & Stock
  const [price, setPrice] = useState('');
  const [discountPrice, setDiscountPrice] = useState('');
  const [stock, setStock] = useState('');
  const [status, setStatus] = useState('active');
  const [isFeatured, setIsFeatured] = useState(false);
  
  // Images
  const [imageUrl, setImageUrl] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);

  // Specifications
  const [specs, setSpecs] = useState<Spec[]>([]);

  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

  useEffect(() => {
    const fetchData = async () => {
      try {
        const catRes = await axios.get(`${API_URL}/categories`);
        if (catRes.data.success) {
          setCategories(catRes.data.categories);
        }

        const prodRes = await axios.get(`${API_URL}/products/${id}`);
        if (prodRes.data.success) {
          const prod = prodRes.data.product;
          setName(prod.name);
          setDescription(prod.description);
          setBrand(prod.brand);
          setCategory(prod.category._id || prod.category);
          setPrice(prod.price.toString());
          setDiscountPrice(prod.discountPrice ? prod.discountPrice.toString() : '');
          setStock(prod.stock.toString());
          setStatus(prod.status);
          setIsFeatured(prod.isFeatured || false);
          setImages(prod.images || []);
          setSpecs(prod.specifications || []);
        }
      } catch (error) {
        console.error('Error fetching edit product details:', error);
        setErrorMsg('Failed to pre-fetch product catalog details.');
      }
      setLoading(false);
    };

    if (id) {
      fetchData();
    }
  }, [id]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    setUploading(true);
    setErrorMsg('');

    const file = e.target.files[0];
    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await axios.post(`${API_URL}/products/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.data.success && res.data.imagePath) {
        const fullPath = `http://localhost:5000${res.data.imagePath}`;
        setImages([...images, fullPath]);
        setSuccessMsg('Image uploaded successfully!');
      }
    } catch (error: any) {
      const msg = error.response?.data?.message || 'File upload failed.';
      setErrorMsg(msg);
    }
    setUploading(false);
  };

  const handleAddUrlImage = () => {
    if (imageUrl.trim()) {
      setImages([...images, imageUrl.trim()]);
      setImageUrl('');
    }
  };

  const handleRemoveImage = (idx: number) => {
    setImages(images.filter((_, i) => i !== idx));
  };

  const handleAddSpecRow = () => {
    setSpecs([...specs, { key: '', value: '' }]);
  };

  const handleSpecChange = (idx: number, field: 'key' | 'value', val: string) => {
    const newSpecs = [...specs];
    newSpecs[idx][field] = val;
    setSpecs(newSpecs);
  };

  const handleRemoveSpecRow = (idx: number) => {
    setSpecs(specs.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');
    setSaving(true);

    if (images.length === 0) {
      setErrorMsg('Please specify at least one product image.');
      setSaving(false);
      return;
    }

    const activeSpecs = specs.filter((s) => s.key.trim() && s.value.trim());

    try {
      const productData = {
        name,
        description,
        brand,
        category,
        price: Number(price),
        discountPrice: discountPrice ? Number(discountPrice) : 0,
        stock: Number(stock),
        images,
        isFeatured,
        status,
        specifications: activeSpecs,
      };

      const res = await axios.put(`${API_URL}/products/${id}`, productData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.data.success) {
        setSuccessMsg('Product details updated successfully!');
        setTimeout(() => router.push('/admin/products'), 1000);
      }
    } catch (error: any) {
      const msg = error.response?.data?.message || 'Error occurred while saving product.';
      setErrorMsg(msg);
      setSaving(false);
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6 select-none font-sans">
        
        {/* Header */}
        <div className="flex justify-between items-center border-b border-outline-variant/30 pb-5">
          <div>
            <span className="text-[12px] font-bold text-secondary uppercase tracking-widest block mb-1">Catalog Admin</span>
            <h1 className="text-[28px] font-extrabold text-primary font-headline">Edit Product Details</h1>
          </div>
          <button
            onClick={() => router.push('/admin/products')}
            className="border border-outline-variant text-text-primary py-2.5 px-6 rounded-lg text-[13px] font-bold hover:bg-surface-container transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[16px]">arrow_back</span>
            Back to List
          </button>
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

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="h-10 w-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8 text-[13px] md:text-[14px]">
            {/* Left Column Forms */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* General Info */}
              <div className="bg-white border border-outline-variant/30 rounded-2xl p-6 shadow-sm space-y-5">
                <h3 className="font-extrabold text-[16px] text-primary font-headline border-b border-outline-variant/20 pb-3 flex items-center gap-2">
                  <span className="material-symbols-outlined text-[20px]">info</span>
                  General Product Information
                </h3>

                <div>
                  <label className="block text-[13px] font-bold text-text-primary mb-1.5 font-sans">Product Title *</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="w-full bg-surface-container rounded-lg py-2.5 px-4 outline-none text-[13px] border border-outline-variant/20 text-text-primary focus:ring-1 focus:ring-primary focus:bg-white transition-all font-sans"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[13px] font-bold text-text-primary mb-1.5 font-sans">Brand / Make *</label>
                    <input
                      type="text"
                      value={brand}
                      onChange={(e) => setBrand(e.target.value)}
                      required
                      className="w-full bg-surface-container rounded-lg py-2.5 px-4 outline-none text-[13px] border border-outline-variant/20 text-text-primary focus:ring-1 focus:ring-primary focus:bg-white transition-all font-sans"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-[13px] font-bold text-text-primary mb-1.5 font-sans">Category *</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      required
                      className="w-full bg-surface-container text-text-primary border-none rounded-lg text-[13px] font-bold py-2.5 px-4 focus:ring-1 focus:ring-primary outline-none"
                    >
                      {categories.map((cat) => (
                        <option key={cat._id} value={cat._id}>{cat.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[13px] font-bold text-text-primary mb-1.5 font-sans">Description *</label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={6}
                    required
                    className="w-full bg-surface-container rounded-lg py-2.5 px-4 outline-none text-[13px] border border-outline-variant/20 text-text-primary focus:ring-1 focus:ring-primary focus:bg-white transition-all font-sans"
                  />
                </div>
              </div>

              {/* Technical Specifications */}
              <div className="bg-white border border-outline-variant/30 rounded-2xl p-6 shadow-sm space-y-5">
                <div className="flex justify-between items-center border-b border-outline-variant/20 pb-3">
                  <h3 className="font-extrabold text-[16px] text-primary font-headline flex items-center gap-2">
                    <span className="material-symbols-outlined text-[20px]">settings_suggest</span>
                    Technical Specifications
                  </h3>
                  <button
                    type="button"
                    onClick={handleAddSpecRow}
                    className="text-[12px] font-bold text-secondary hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[15px]">add</span>
                    Add Row
                  </button>
                </div>

                <div className="space-y-3">
                  {specs.map((spec, i) => (
                    <div key={i} className="flex gap-4 items-center">
                      <input
                        type="text"
                        value={spec.key}
                        onChange={(e) => handleSpecChange(i, 'key', e.target.value)}
                        placeholder="Spec Key (e.g. Memory)"
                        className="w-1/3 bg-surface-container rounded-lg py-2.5 px-4 outline-none text-[13px] border border-outline-variant/20 text-text-primary focus:ring-1 focus:ring-primary focus:bg-white transition-all"
                      />
                      <input
                        type="text"
                        value={spec.value}
                        onChange={(e) => handleSpecChange(i, 'value', e.target.value)}
                        placeholder="Spec Value (e.g. 16GB)"
                        className="flex-grow bg-surface-container rounded-lg py-2.5 px-4 outline-none text-[13px] border border-outline-variant/20 text-text-primary focus:ring-1 focus:ring-primary focus:bg-white transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveSpecRow(i)}
                        className="text-text-secondary hover:text-status-error p-1.5 cursor-pointer shrink-0"
                      >
                        <span className="material-symbols-outlined text-[18px]">close</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Right Column: Pricing & Images */}
            <div className="space-y-6">
              
              {/* Pricing & Inventory */}
              <div className="bg-white border border-outline-variant/30 rounded-2xl p-6 shadow-sm space-y-4">
                <h3 className="font-extrabold text-[16px] text-primary font-headline border-b border-outline-variant/20 pb-3 flex items-center gap-2">
                  <span className="material-symbols-outlined text-[20px]">sell</span>
                  Pricing &amp; Inventory
                </h3>

                <div>
                  <label className="block text-[13px] font-bold text-text-primary mb-1.5 font-sans">Regular Price (£) *</label>
                  <input
                    type="number"
                    step="0.01"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    required
                    className="w-full bg-surface-container rounded-lg py-2.5 px-4 outline-none text-[13px] border border-outline-variant/20 text-text-primary focus:ring-1 focus:ring-primary focus:bg-white transition-all font-sans"
                  />
                </div>

                <div>
                  <label className="block text-[13px] font-bold text-text-primary mb-1.5 font-sans">Discount Price (£)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={discountPrice}
                    onChange={(e) => setDiscountPrice(e.target.value)}
                    placeholder="Leave empty or 0 if no discount"
                    className="w-full bg-surface-container rounded-lg py-2.5 px-4 outline-none text-[13px] border border-outline-variant/20 text-text-primary focus:ring-1 focus:ring-primary focus:bg-white transition-all font-sans"
                  />
                </div>

                <div>
                  <label className="block text-[13px] font-bold text-text-primary mb-1.5 font-sans">Stock Quantity *</label>
                  <input
                    type="number"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    required
                    className="w-full bg-surface-container rounded-lg py-2.5 px-4 outline-none text-[13px] border border-outline-variant/20 text-text-primary focus:ring-1 focus:ring-primary focus:bg-white transition-all font-sans"
                  />
                </div>

                <div className="flex gap-4 pt-2">
                  <label className="flex items-center gap-2 text-[13px] font-bold text-text-primary cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isFeatured}
                      onChange={(e) => setIsFeatured(e.target.checked)}
                      className="text-primary focus:ring-primary h-4 w-4 border-outline-variant rounded"
                    />
                    <span>Featured Product</span>
                  </label>
                </div>

                <div>
                  <label className="block text-[13px] font-bold text-text-primary mb-1.5 font-sans">Listing Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full bg-surface-container text-text-primary border-none rounded-lg text-[13px] font-bold py-2.5 px-4 focus:ring-1 focus:ring-primary outline-none"
                  >
                    <option value="active">Active (Listed)</option>
                    <option value="draft">Draft (Private)</option>
                  </select>
                </div>
              </div>

              {/* Product Images */}
              <div className="bg-white border border-outline-variant/30 rounded-2xl p-6 shadow-sm space-y-4">
                <h3 className="font-extrabold text-[16px] text-primary font-headline border-b border-outline-variant/20 pb-3 flex items-center gap-2">
                  <span className="material-symbols-outlined text-[20px]">image</span>
                  Product Images
                </h3>

                <div>
                  <label className="block text-[12px] font-bold text-text-secondary mb-1.5">Upload Local Image</label>
                  <input
                    type="file"
                    onChange={handleFileUpload}
                    disabled={uploading}
                    className="w-full bg-surface-container rounded-lg py-2 px-3 text-[12px] border border-outline-variant/10 text-text-secondary file:mr-4 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-[11px] file:font-bold file:bg-primary file:text-on-primary hover:file:opacity-90 cursor-pointer"
                  />
                  {uploading && <span className="text-[11px] font-bold text-secondary animate-pulse block mt-1">Uploading file to server...</span>}
                </div>

                <div className="border-t border-outline-variant/10 pt-4">
                  <label className="block text-[12px] font-bold text-text-secondary mb-1.5">Or Add Image URL Link</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      placeholder="https://example.com/image.jpg"
                      className="flex-grow bg-surface-container rounded-lg py-2 px-3 outline-none text-[12px] border border-outline-variant/20"
                    />
                    <button
                      type="button"
                      onClick={handleAddUrlImage}
                      className="bg-primary text-on-primary py-2 px-4 rounded-lg font-bold text-[12px] hover:opacity-90 transition-opacity cursor-pointer shrink-0"
                    >
                      Add
                    </button>
                  </div>
                </div>

                {images.length > 0 && (
                  <div className="border-t border-outline-variant/10 pt-4 space-y-2">
                    <span className="block text-[12px] font-bold text-text-primary">Image Queue ({images.length})</span>
                    <div className="grid grid-cols-4 gap-2">
                      {images.map((img, i) => (
                        <div key={i} className="relative group aspect-square border border-outline-variant/20 rounded overflow-hidden">
                          <img src={img} alt="" className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => handleRemoveImage(i)}
                            className="absolute inset-0 bg-black/50 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-pointer"
                            title="Remove Image"
                          >
                            <span className="material-symbols-outlined text-[16px]">delete</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <button
                type="submit"
                disabled={saving}
                className="w-full bg-secondary text-on-secondary py-3.5 rounded-xl font-bold hover:opacity-95 transition-opacity cursor-pointer flex items-center justify-center gap-2 shadow"
              >
                <span className="material-symbols-outlined text-[18px]">save</span>
                {saving ? 'Saving Details...' : 'Save Product Updates'}
              </button>
            </div>
          </form>
        )}

      </div>
    </AdminLayout>
  );
}
