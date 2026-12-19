import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { Address, UserProfile } from '../types';
import { generateId, hashPassword } from '../lib/utils';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

interface StoredUser extends UserProfile {
  passwordHash: string;
}

interface AuthContextValue {
  user: UserProfile | null;
  isAdmin: boolean;
  isLoading: boolean;
  addresses: Address[];
  favorites: string[];
  allUsers: UserProfile[];
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string; user?: UserProfile }>;
  register: (data: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateProfile: (data: { fullName: string; phone: string }) => void;
  saveAddress: (addr: Omit<Address, 'id'> & { id?: string }) => Address;
  deleteAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
  toggleFavorite: (productId: string) => void;
  isFavorite: (productId: string) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const USERS_KEY = 'vsm_users_v1';
const SESSION_KEY = 'vsm_session_v1';
const ADDRESSES_KEY = 'vsm_addresses_v2';
const FAVORITES_KEY = 'vsm_favorites_v1';

async function getSeedUsers(): Promise<StoredUser[]> {
  const adminHash = await hashPassword('Admin@123');
  const customerHash = await hashPassword('Customer@123');
  return [
    {
      id: 'user-admin-1',
      email: 'admin@vaibhavmart.in',
      fullName: 'Vaibhav Patil (Owner)',
      phone: '9822045120',
      role: 'admin',
      passwordHash: adminHash,
      createdAt: '2026-01-10T08:00:00Z',
    },
    {
      id: 'user-customer-1',
      email: 'priya@example.com',
      fullName: 'Priya Deshmukh',
      phone: '9823011223',
      role: 'customer',
      passwordHash: customerHash,
      createdAt: '2026-06-14T10:30:00Z',
    },
  ];
}

const SEED_ADDRESSES: Record<string, Address[]> = {
  'user-customer-1': [
    {
      id: 'addr-1',
      userId: 'user-customer-1',
      label: 'Home',
      recipientName: 'Priya Deshmukh',
      phone: '9823011223',
      line1: 'Flat 502, Greenwoods Apartment',
      landmark: 'Near Ganpati Mandir',
      area: 'Gandhi Ward (Library Rd)',
      city: 'Pandharkawada',
      pincode: '445302',
      distanceKm: 0.4,
      isDefault: true,
    },
    {
      id: 'addr-2',
      userId: 'user-customer-1',
      label: 'Office',
      recipientName: 'Priya Deshmukh',
      phone: '9823011223',
      line1: 'Near Market Yard, Kelapur Rd',
      landmark: 'Opp. Bank of Maharashtra',
      area: 'Kelapur Road',
      city: 'Pandharkawada',
      pincode: '445302',
      distanceKm: 2.1,
      isDefault: false,
    },
  ],
};

function stripHash(u: StoredUser): UserProfile {
  const { passwordHash: _, ...rest } = u;
  return rest;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<StoredUser[]>([]);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [addressMap, setAddressMap] = useState<Record<string, Address[]>>({});
  const [favoritesMap, setFavoritesMap] = useState<Record<string, string[]>>({});

  useEffect(() => {
    let mounted = true;
    async function init() {
      // Load local users
      let storedUsers: StoredUser[] = [];
      try {
        const raw = localStorage.getItem(USERS_KEY);
        if (raw) storedUsers = JSON.parse(raw);
      } catch {
        storedUsers = [];
      }
      if (!storedUsers.length) {
        storedUsers = await getSeedUsers();
        localStorage.setItem(USERS_KEY, JSON.stringify(storedUsers));
      }
      if (!mounted) return;
      setUsers(storedUsers);

      // Addresses & favorites
      try {
        const rawAddr = localStorage.getItem(ADDRESSES_KEY);
        setAddressMap(rawAddr ? JSON.parse(rawAddr) : SEED_ADDRESSES);
      } catch {
        setAddressMap(SEED_ADDRESSES);
      }
      try {
        const rawFav = localStorage.getItem(FAVORITES_KEY);
        setFavoritesMap(
          rawFav
            ? JSON.parse(rawFav)
            : { 'user-customer-1': ['prod-alphonso-mango', 'prod-indrayani-rice', 'prod-amul-ghee'] }
        );
      } catch {
        setFavoritesMap({});
      }

      // Restore session
      if (isSupabaseConfigured && supabase) {
        const { data } = await supabase.auth.getSession();
        if (data.session?.user && mounted) {
          const { data: prof } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', data.session.user.id)
            .single();
          if (prof) {
            setUser({
              id: prof.id,
              email: prof.email,
              fullName: prof.full_name,
              phone: prof.phone || '',
              role: prof.role,
              createdAt: prof.created_at,
            });
          }
        }
      } else {
        try {
          const sessionUserId = localStorage.getItem(SESSION_KEY);
          if (sessionUserId) {
            const found = storedUsers.find((u) => u.id === sessionUserId);
            if (found && mounted) setUser(stripHash(found));
          }
        } catch {
          // ignore
        }
      }
      if (mounted) setIsLoading(false);
    }
    init();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (Object.keys(addressMap).length) {
      localStorage.setItem(ADDRESSES_KEY, JSON.stringify(addressMap));
    }
  }, [addressMap]);

  useEffect(() => {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favoritesMap));
  }, [favoritesMap]);

  const login = useCallback(
    async (email: string, password: string) => {
      const normalized = email.trim().toLowerCase();
      if (!normalized || !password) {
        return { ok: false, error: 'Please enter both email and password.' };
      }

      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: normalized,
          password,
        });
        if (error || !data.user) {
          return { ok: false, error: error?.message || 'Invalid credentials.' };
        }
        const { data: prof } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', data.user.id)
          .single();
        const profile: UserProfile = prof
          ? {
              id: prof.id,
              email: prof.email,
              fullName: prof.full_name,
              phone: prof.phone || '',
              role: prof.role,
              createdAt: prof.created_at,
            }
          : {
              id: data.user.id,
              email: data.user.email || normalized,
              fullName: data.user.user_metadata?.full_name || 'Customer',
              phone: data.user.user_metadata?.phone || '',
              role: 'customer',
              createdAt: data.user.created_at,
            };
        setUser(profile);
        return { ok: true, user: profile };
      }

      const list = users.length ? users : await getSeedUsers();
      const target = list.find((u) => u.email.toLowerCase() === normalized);
      if (!target) {
        return { ok: false, error: 'No account found with this email address.' };
      }
      const hashed = await hashPassword(password);
      if (target.passwordHash !== hashed) {
        return { ok: false, error: 'Incorrect password. Please try again.' };
      }
      const profile = stripHash(target);
      setUser(profile);
      localStorage.setItem(SESSION_KEY, target.id);
      return { ok: true, user: profile };
    },
    [users]
  );

  const register = useCallback(
    async (data: { fullName: string; email: string; phone: string; password: string }) => {
      const normalized = data.email.trim().toLowerCase();
      if (!data.fullName.trim()) return { ok: false, error: 'Full name is required.' };
      if (!/^\S+@\S+\.\S+$/.test(normalized)) return { ok: false, error: 'Please enter a valid email.' };
      if (!/^\d{10}$/.test(data.phone.replace(/\D/g, '').slice(-10))) {
        return { ok: false, error: 'Please enter a valid 10-digit mobile number.' };
      }
      if (data.password.length < 6) return { ok: false, error: 'Password must be at least 6 characters.' };

      if (isSupabaseConfigured && supabase) {
        const { data: authData, error } = await supabase.auth.signUp({
          email: normalized,
          password: data.password,
          options: {
            data: { full_name: data.fullName.trim(), phone: data.phone.trim() },
          },
        });
        if (error || !authData.user) {
          return { ok: false, error: error?.message || 'Registration failed.' };
        }
        await supabase.from('profiles').upsert({
          id: authData.user.id,
          email: normalized,
          full_name: data.fullName.trim(),
          phone: data.phone.trim(),
          role: 'customer',
        });
        const profile: UserProfile = {
          id: authData.user.id,
          email: normalized,
          fullName: data.fullName.trim(),
          phone: data.phone.trim(),
          role: 'customer',
          createdAt: new Date().toISOString(),
        };
        setUser(profile);
        return { ok: true };
      }

      if (users.some((u) => u.email.toLowerCase() === normalized)) {
        return { ok: false, error: 'An account with this email already exists.' };
      }
      const passwordHash = await hashPassword(data.password);
      const newUser: StoredUser = {
        id: generateId('usr'),
        email: normalized,
        fullName: data.fullName.trim(),
        phone: data.phone.replace(/\D/g, '').slice(-10),
        role: 'customer',
        passwordHash,
        createdAt: new Date().toISOString(),
      };
      const updated = [...users, newUser];
      setUsers(updated);
      localStorage.setItem(USERS_KEY, JSON.stringify(updated));
      localStorage.setItem(SESSION_KEY, newUser.id);
      setUser(stripHash(newUser));
      return { ok: true };
    },
    [users]
  );

  const logout = useCallback(async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    localStorage.removeItem(SESSION_KEY);
    setUser(null);
  }, []);

  const updateProfile = useCallback(
    (data: { fullName: string; phone: string }) => {
      if (!user) return;
      const updatedUser: UserProfile = { ...user, fullName: data.fullName.trim(), phone: data.phone.trim() };
      setUser(updatedUser);
      setUsers((prev) => {
        const next = prev.map((u) => (u.id === user.id ? { ...u, ...data } : u));
        localStorage.setItem(USERS_KEY, JSON.stringify(next));
        return next;
      });
    },
    [user]
  );

  const ownerKey = user?.id || 'guest';
  const addresses = addressMap[ownerKey] || [];
  const favorites = favoritesMap[ownerKey] || [];

  const saveAddress = useCallback(
    (addr: Omit<Address, 'id'> & { id?: string }): Address => {
      const id = addr.id || generateId('addr');
      const full: Address = { ...addr, id, userId: ownerKey };
      setAddressMap((prev) => {
        const existing = prev[ownerKey] || [];
        let next = addr.id
          ? existing.map((a) => (a.id === addr.id ? full : a))
          : [...existing, full];
        if (full.isDefault || next.length === 1) {
          next = next.map((a) => ({ ...a, isDefault: a.id === full.id }));
        }
        return { ...prev, [ownerKey]: next };
      });
      return full;
    },
    [ownerKey]
  );

  const deleteAddress = useCallback(
    (id: string) => {
      setAddressMap((prev) => {
        const next = (prev[ownerKey] || []).filter((a) => a.id !== id);
        if (next.length && !next.some((a) => a.isDefault)) next[0].isDefault = true;
        return { ...prev, [ownerKey]: next };
      });
    },
    [ownerKey]
  );

  const setDefaultAddress = useCallback(
    (id: string) => {
      setAddressMap((prev) => ({
        ...prev,
        [ownerKey]: (prev[ownerKey] || []).map((a) => ({ ...a, isDefault: a.id === id })),
      }));
    },
    [ownerKey]
  );

  const toggleFavorite = useCallback(
    (productId: string) => {
      setFavoritesMap((prev) => {
        const current = prev[ownerKey] || [];
        const exists = current.includes(productId);
        return {
          ...prev,
          [ownerKey]: exists ? current.filter((id) => id !== productId) : [...current, productId],
        };
      });
    },
    [ownerKey]
  );

  const isFavorite = useCallback(
    (productId: string) => favorites.includes(productId),
    [favorites]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        isAdmin: user?.role === 'admin',
        isLoading,
        addresses,
        favorites,
        allUsers: users.map(stripHash),
        login,
        register,
        logout,
        updateProfile,
        saveAddress,
        deleteAddress,
        setDefaultAddress,
        toggleFavorite,
        isFavorite,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
