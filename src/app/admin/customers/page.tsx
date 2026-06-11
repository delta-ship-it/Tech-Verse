"use client";

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { AdminLayout } from '@/components/AdminLayout';
import { useAuth } from '@/context/AuthContext';

interface User {
  _id: string;
  name: string;
  email: string;
  role: string;
  phone?: string;
  isActive: boolean;
  createdAt: string;
}

export default function AdminCustomersPage() {
  const { token } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data.success) {
        setUsers(res.data.users);
      }
    } catch (error) {
      console.error('Error fetching admin customers:', error);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (token) {
      fetchUsers();
    }
  }, [token]);

  const handleRoleToggle = async (userId: string, currentRole: string) => {
    setSuccessMsg('');
    setErrorMsg('');
    const targetRole = currentRole === 'admin' ? 'user' : 'admin';
    if (!window.confirm(`Are you sure you want to change this user's role to ${targetRole}?`)) return;

    try {
      const res = await axios.put(
        `${API_URL}/users/${userId}`,
        { role: targetRole },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data.success) {
        setSuccessMsg(`User role updated to ${targetRole} successfully!`);
        setUsers(users.map((u) => (u._id === userId ? res.data.user : u)));
      }
    } catch (error: any) {
      const msg = error.response?.data?.message || 'Failed to update user role.';
      setErrorMsg(msg);
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6 select-none font-sans">
        
        {/* Header */}
        <div className="border-b border-outline-variant/30 pb-5">
          <span className="text-[12px] font-bold text-secondary uppercase tracking-widest block mb-1">User Admin</span>
          <h1 className="text-[28px] font-extrabold text-primary font-headline">Customer Accounts</h1>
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

        {/* Table list */}
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="h-10 w-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : users.length === 0 ? (
          <div className="bg-white border border-outline-variant/30 rounded-2xl p-16 text-center shadow-sm text-text-secondary">
            No registered users found in the database.
          </div>
        ) : (
          <div className="bg-white border border-outline-variant/30 rounded-2xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-container-low border-b border-outline-variant/20 text-[11px] font-bold text-text-secondary uppercase tracking-wider">
                    <th className="p-4">Customer Name</th>
                    <th className="p-4">Email Address</th>
                    <th className="p-4">Phone Number</th>
                    <th className="p-4">Created Date</th>
                    <th className="p-4">Role Badge</th>
                    <th className="p-4 text-right">Role Actions</th>
                  </tr>
                </thead>
                <tbody className="text-[13px]">
                  {users.map((item) => (
                    <tr 
                      key={item._id}
                      className="border-b border-outline-variant/10 hover:bg-surface-container-low transition-colors"
                    >
                      <td className="p-4 font-bold text-text-primary">{item.name}</td>
                      <td className="p-4 font-semibold text-primary">{item.email}</td>
                      <td className="p-4 text-text-secondary">{item.phone || 'Not Specified'}</td>
                      <td className="p-4 text-text-secondary">
                        {new Date(item.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </td>
                      <td className="p-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          item.role === 'admin' ? 'bg-primary-container text-white' : 'bg-secondary-container text-on-secondary-fixed'
                        }`}>
                          {item.role}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        {item.email !== 'admin@techverse.com' ? (
                          <button
                            onClick={() => handleRoleToggle(item._id, item.role)}
                            className="bg-surface-container hover:bg-surface-container-high border border-outline-variant/25 text-text-primary py-1.5 px-3 rounded-lg text-[11px] font-bold transition-all cursor-pointer"
                          >
                            Toggle Role
                          </button>
                        ) : (
                          <span className="text-[11px] text-outline font-semibold italic">Master Root Admin</span>
                        )}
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
