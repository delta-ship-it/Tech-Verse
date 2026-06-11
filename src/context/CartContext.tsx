"use client";

import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { useAuth } from './AuthContext';

import { Product } from '@/types/product';

export interface CartItem {
  product: Product;
  quantity: number;
  _id?: string; // MongoDB item id if populated
}

interface CartContextType {
  cartItems: CartItem[];
  wishlistItems: Product[];
  cartCount: number;
  cartTotal: number;
  cartSavings: number;
  addToCart: (product: Product, quantity?: number) => Promise<void>;
  updateCartQty: (productId: string, quantity: number) => Promise<void>;
  removeFromCart: (productId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  isInCart: (productId: string) => boolean;
  addToWishlist: (product: Product) => Promise<void>;
  removeFromWishlist: (productId: string) => Promise<void>;
  isInWishlist: (productId: string) => boolean;
  syncCartWithDB: () => Promise<void>;
  loading: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [wishlistItems, setWishlistItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const { token, isAuthenticated } = useAuth();

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

  // Calculate cart counts/totals
  const cartCount = cartItems.reduce((count, item) => count + item.quantity, 0);
  const cartTotal = cartItems.reduce((total, item) => {
    const price = item.product.discountPrice && item.product.discountPrice > 0 
      ? item.product.discountPrice 
      : item.product.price;
    return total + price * item.quantity;
  }, 0);
  const cartSavings = cartItems.reduce((savings, item) => {
    if (item.product.discountPrice && item.product.discountPrice > 0) {
      return savings + (item.product.price - item.product.discountPrice) * item.quantity;
    }
    return savings;
  }, 0);

  // Load cart and wishlist
  useEffect(() => {
    const loadCartData = async () => {
      setLoading(true);
      if (isAuthenticated && token) {
        try {
          // 1. First sync guest items from localStorage if any exist
          const guestCart = localStorage.getItem('techverse_guest_cart');
          if (guestCart) {
            const parsedGuestCart = JSON.parse(guestCart) as CartItem[];
            if (parsedGuestCart.length > 0) {
              const syncItems = parsedGuestCart.map((item) => ({
                product: item.product._id,
                quantity: item.quantity,
              }));
              await axios.post(
                `${API_URL}/cart`,
                { items: syncItems },
                { headers: { Authorization: `Bearer ${token}` } }
              );
              localStorage.removeItem('techverse_guest_cart');
            }
          }

          // 2. Fetch fresh cart from DB
          const cartRes = await axios.get(`${API_URL}/cart`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (cartRes.data.success) {
            setCartItems(cartRes.data.items);
          }

          // 3. Fetch wishlist from DB
          const wishlistRes = await axios.get(`${API_URL}/wishlist`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (wishlistRes.data.success) {
            setWishlistItems(wishlistRes.data.products);
          }
        } catch (error) {
          console.error('Error fetching cart/wishlist from DB:', error);
        }
      } else {
        // Logged out - load from localStorage
        const storedCart = localStorage.getItem('techverse_guest_cart');
        if (storedCart) {
          setCartItems(JSON.parse(storedCart));
        } else {
          setCartItems([]);
        }
        
        const storedWishlist = localStorage.getItem('techverse_guest_wishlist');
        if (storedWishlist) {
          setWishlistItems(JSON.parse(storedWishlist));
        } else {
          setWishlistItems([]);
        }
      }
      setLoading(false);
    };

    loadCartData();
  }, [isAuthenticated, token]);

  const syncCartWithDB = async () => {
    if (isAuthenticated && token) {
      try {
        const cartRes = await axios.get(`${API_URL}/cart`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (cartRes.data.success) {
          setCartItems(cartRes.data.items);
        }
      } catch (error) {
        console.error('Error syncing cart:', error);
      }
    }
  };

  const addToCart = async (product: Product, quantity: number = 1) => {
    if (isAuthenticated && token) {
      try {
        const res = await axios.post(
          `${API_URL}/cart`,
          { productId: product._id, quantity },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (res.data.success) {
          setCartItems(res.data.items);
        }
      } catch (error) {
        console.error('Error adding to DB cart:', error);
      }
    } else {
      // Offline guest cart
      const newCart = [...cartItems];
      const itemIndex = newCart.findIndex((item) => item.product._id === product._id);

      if (itemIndex > -1) {
        newCart[itemIndex].quantity += quantity;
      } else {
        newCart.push({ product, quantity });
      }

      setCartItems(newCart);
      localStorage.setItem('techverse_guest_cart', JSON.stringify(newCart));
    }
  };

  const updateCartQty = async (productId: string, quantity: number) => {
    if (quantity <= 0) {
      await removeFromCart(productId);
      return;
    }

    if (isAuthenticated && token) {
      try {
        // Find MongoDB item _id
        const item = cartItems.find((item) => item.product._id === productId);
        if (item && item._id) {
          const res = await axios.put(
            `${API_URL}/cart/${item._id}`,
            { quantity },
            { headers: { Authorization: `Bearer ${token}` } }
          );
          if (res.data.success) {
            setCartItems(res.data.items);
          }
        }
      } catch (error) {
        console.error('Error updating DB cart quantity:', error);
      }
    } else {
      const newCart = cartItems.map((item) => {
        if (item.product._id === productId) {
          return { ...item, quantity };
        }
        return item;
      });
      setCartItems(newCart);
      localStorage.setItem('techverse_guest_cart', JSON.stringify(newCart));
    }
  };

  const removeFromCart = async (productId: string) => {
    if (isAuthenticated && token) {
      try {
        const item = cartItems.find((item) => item.product._id === productId);
        if (item && item._id) {
          const res = await axios.delete(`${API_URL}/cart/${item._id}`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (res.data.success) {
            setCartItems(res.data.items);
          }
        }
      } catch (error) {
        console.error('Error removing from DB cart:', error);
      }
    } else {
      const newCart = cartItems.filter((item) => item.product._id !== productId);
      setCartItems(newCart);
      localStorage.setItem('techverse_guest_cart', JSON.stringify(newCart));
    }
  };

  const clearCart = async () => {
    if (isAuthenticated && token) {
      try {
        await axios.delete(`${API_URL}/cart`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setCartItems([]);
      } catch (error) {
        console.error('Error clearing DB cart:', error);
      }
    } else {
      setCartItems([]);
      localStorage.removeItem('techverse_guest_cart');
    }
  };

  const isInCart = (productId: string) => {
    return cartItems.some((item) => item.product._id === productId);
  };

  const addToWishlist = async (product: Product) => {
    if (isAuthenticated && token) {
      try {
        const res = await axios.post(
          `${API_URL}/wishlist`,
          { productId: product._id },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (res.data.success) {
          setWishlistItems(res.data.products);
        }
      } catch (error) {
        console.error('Error adding to DB wishlist:', error);
      }
    } else {
      if (!wishlistItems.some((item) => item._id === product._id)) {
        const newWishlist = [...wishlistItems, product];
        setWishlistItems(newWishlist);
        localStorage.setItem('techverse_guest_wishlist', JSON.stringify(newWishlist));
      }
    }
  };

  const removeFromWishlist = async (productId: string) => {
    if (isAuthenticated && token) {
      try {
        const res = await axios.delete(`${API_URL}/wishlist/${productId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.data.success) {
          setWishlistItems(res.data.products);
        }
      } catch (error) {
        console.error('Error removing from DB wishlist:', error);
      }
    } else {
      const newWishlist = wishlistItems.filter((item) => item._id !== productId);
      setWishlistItems(newWishlist);
      localStorage.setItem('techverse_guest_wishlist', JSON.stringify(newWishlist));
    }
  };

  const isInWishlist = (productId: string) => {
    return wishlistItems.some((item) => item._id === productId);
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        wishlistItems,
        cartCount,
        cartTotal,
        cartSavings,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        isInCart,
        addToWishlist,
        removeFromWishlist,
        isInWishlist,
        syncCartWithDB,
        loading,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
