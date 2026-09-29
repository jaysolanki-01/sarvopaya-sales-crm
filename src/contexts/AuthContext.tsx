import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole, UserStatus } from '../types';
import { INITIAL_USERS } from '../data/mockData';

interface AuthContextType {
  currentUser: User | null;
  users: User[];
  pendingUsers: User[];
  isAdmin: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => { success: boolean; error?: string };
  registerAccessRequest: (data: {
    name: string;
    email: string;
    phone: string;
    role: UserRole;
    title: string;
    password?: string;
  }) => { success: boolean; message?: string; error?: string };
  approveUser: (userId: string) => void;
  rejectUser: (userId: string) => void;
  switchUser: (userId: string) => void;
  updateUserCredentials: (
    userId: string,
    updates: {
      name?: string;
      email?: string;
      phone?: string;
      role?: UserRole;
      title?: string;
      username?: string;
      password?: string;
      status?: UserStatus;
    }
  ) => void;
  createUser: (userData: {
    name: string;
    email: string;
    username?: string;
    password?: string;
    phone: string;
    role: UserRole;
    title: string;
    avatar?: string;
  }) => User;
  deleteUser: (userId: string) => void;
  updateCurrentUserProfile: (profile: Partial<User>) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('sarvopaya_users');
    if (!saved) return INITIAL_USERS;
    try {
      const parsed: User[] = JSON.parse(saved);
      return parsed.map((u) => {
        const defaultMatch = INITIAL_USERS.find((init) => init.id === u.id);
        return {
          ...u,
          status: u.status || 'ACTIVE',
          email: u.email || defaultMatch?.email || '',
          username: u.username || u.email.split('@')[0],
          password: u.password || defaultMatch?.password || 'Sarvopaya@2026',
        };
      });
    } catch {
      return INITIAL_USERS;
    }
  });

  // Track authenticated user ID. Null if logged out.
  const [currentUserId, setCurrentUserId] = useState<string | null>(() => {
    return localStorage.getItem('sarvopaya_active_user_id') || 'user-admin';
  });

  const currentUser = currentUserId ? users.find((u) => u.id === currentUserId) || null : null;
  const isAuthenticated = !!currentUser && currentUser.status === 'ACTIVE';
  const isAdmin = currentUser?.role === 'ADMIN';

  // Derived pending access requests waiting for Admin approval
  const pendingUsers = users.filter((u) => u.status === 'PENDING_APPROVAL');

  useEffect(() => {
    localStorage.setItem('sarvopaya_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    if (currentUserId) {
      localStorage.setItem('sarvopaya_active_user_id', currentUserId);
    } else {
      localStorage.removeItem('sarvopaya_active_user_id');
    }
  }, [currentUserId]);

  /**
   * Secure Login: Official Email is REQUIRED.
   * Prevents unauthorized / random logins without prior admin approval.
   */
  const login = (emailInput: string, pass: string): { success: boolean; error?: string } => {
    const cleanEmail = emailInput.trim().toLowerCase();

    if (!cleanEmail) {
      return { success: false, error: 'Corporate email is strictly required to sign in.' };
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      return { success: false, error: 'Please enter a valid official corporate email address.' };
    }

    // Match by email strictly (or username if identical to email prefix)
    const userMatch = users.find(
      (u) => u.email.toLowerCase() === cleanEmail || u.username.toLowerCase() === cleanEmail
    );

    // Block unknown / unprovisioned users
    if (!userMatch) {
      return {
        success: false,
        error:
          'Access Denied: Unregistered email address. No random logins allowed. Please request access from the Administrator.',
      };
    }

    // Check Admin Approval Status
    if (userMatch.status === 'PENDING_APPROVAL') {
      return {
        success: false,
        error:
          'Access Pending Approval: Your account has been submitted and is currently awaiting verification and authorization from Administrator (Jay). You cannot log in until approved.',
      };
    }

    if (userMatch.status === 'INACTIVE') {
      return {
        success: false,
        error:
          'Account Suspended: This user profile has been deactivated by the Administrator.',
      };
    }

    if (userMatch.password && userMatch.password !== pass) {
      return {
        success: false,
        error: 'Invalid password credential. Please verify your password.',
      };
    }

    // Successful authorized sign in
    const updatedUser: User = {
      ...userMatch,
      lastLogin: new Date().toISOString(),
    };

    setUsers((prev) => prev.map((u) => (u.id === userMatch.id ? updatedUser : u)));
    setCurrentUserId(userMatch.id);
    return { success: true };
  };

  /**
   * Self-service access registration: Puts account into 'PENDING_APPROVAL'
   * The user CANNOT log in until Administrator clicks "Approve".
   */
  const registerAccessRequest = (data: {
    name: string;
    email: string;
    phone: string;
    role: UserRole;
    title: string;
    password?: string;
  }): { success: boolean; message?: string; error?: string } => {
    const cleanEmail = data.email.trim().toLowerCase();

    if (!cleanEmail) {
      return { success: false, error: 'Corporate email is mandatory.' };
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      return { success: false, error: 'Please enter a valid corporate email address.' };
    }

    // Check if email already registered
    const existing = users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (existing) {
      if (existing.status === 'PENDING_APPROVAL') {
        return {
          success: false,
          error: 'An access request for this corporate email is already awaiting Administrator approval.',
        };
      }
      return {
        success: false,
        error: 'An account with this email address already exists. Please sign in.',
      };
    }

    const newUser: User = {
      id: `user-${Date.now()}`,
      name: data.name.trim(),
      email: cleanEmail,
      username: cleanEmail.split('@')[0],
      password: data.password || 'Sarvopaya@2026',
      phone: data.phone || '+91 98000 00000',
      role: data.role || 'SALES_EXECUTIVE',
      title: data.title || 'Sales Representative',
      avatar: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80`,
      status: 'PENDING_APPROVAL',
      requestedAt: new Date().toISOString(),
    };

    setUsers((prev) => [...prev, newUser]);
    return {
      success: true,
      message:
        'Access request submitted successfully! Your account is locked until approved by Administrator (Jay). You will receive access once vetted.',
    };
  };

  /**
   * Admin explicitly authorizes and approves access
   */
  const approveUser = (userId: string) => {
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id !== userId) return u;
        return {
          ...u,
          status: 'ACTIVE',
          approvedBy: currentUser?.name || 'Jay (Admin)',
          approvedAt: new Date().toISOString(),
        };
      })
    );
  };

  /**
   * Admin rejects or declines unauthorized access request
   */
  const rejectUser = (userId: string) => {
    setUsers((prev) => prev.filter((u) => u.id !== userId));
  };

  const switchUser = (userId: string) => {
    const target = users.find((u) => u.id === userId);
    if (target && target.status === 'ACTIVE') {
      setCurrentUserId(target.id);
    }
  };

  const updateUserCredentials = (
    userId: string,
    updates: {
      name?: string;
      email?: string;
      phone?: string;
      role?: UserRole;
      title?: string;
      username?: string;
      password?: string;
      status?: UserStatus;
    }
  ) => {
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id !== userId) return u;
        return {
          ...u,
          ...updates,
          email: updates.email ? updates.email.trim().toLowerCase() : u.email,
        };
      })
    );
  };

  const createUser = (userData: {
    name: string;
    email: string;
    username?: string;
    password?: string;
    phone: string;
    role: UserRole;
    title: string;
    avatar?: string;
  }): User => {
    const cleanEmail = userData.email.trim().toLowerCase();
    const newUser: User = {
      id: `user-${Date.now()}`,
      name: userData.name,
      email: cleanEmail,
      username: (userData.username || cleanEmail.split('@')[0]).trim().toLowerCase(),
      password: userData.password || 'Sarvopaya@2026',
      phone: userData.phone,
      role: userData.role,
      title: userData.title,
      avatar:
        userData.avatar ||
        `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80`,
      status: 'ACTIVE', // Direct Admin provisioning is pre-approved
      approvedBy: currentUser?.name || 'Jay (Admin)',
      approvedAt: new Date().toISOString(),
    };

    setUsers((prev) => [...prev, newUser]);
    return newUser;
  };

  const deleteUser = (userId: string) => {
    if (userId === 'user-admin') {
      alert('Cannot delete the root Administrator account.');
      return;
    }
    setUsers((prev) => prev.filter((u) => u.id !== userId));
    if (currentUserId === userId) {
      setCurrentUserId('user-admin');
    }
  };

  const updateCurrentUserProfile = (profile: Partial<User>) => {
    if (!currentUser) return;
    setUsers((prev) =>
      prev.map((u) => (u.id === currentUser.id ? { ...u, ...profile } : u))
    );
  };

  const logout = () => {
    setCurrentUserId(null);
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        users,
        pendingUsers,
        isAdmin,
        isAuthenticated,
        login,
        registerAccessRequest,
        approveUser,
        rejectUser,
        switchUser,
        updateUserCredentials,
        createUser,
        deleteUser,
        updateCurrentUserProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
