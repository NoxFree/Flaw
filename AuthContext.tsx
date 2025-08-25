import React, { createContext, useContext, useState, useEffect } from 'react';

interface User {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'admin';
  totalSpent: number;
  orders: Order[];
}

interface Order {
  id: string;
  date: string;
  items: OrderItem[];
  total: number;
  status: string;
}

interface OrderItem {
  id: string;
  name: string;
  portion: string;
  accompaniments: string[];
  price: number;
  quantity: number;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (email: string, password: string, name: string) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
  addOrder: (order: Omit<Order, 'id' | 'date'>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Données par défaut
const defaultUsers: User[] = [
  {
    id: 'admin1',
    email: 'admin@restaurant.com',
    name: 'Admin Principal',
    role: 'admin',
    totalSpent: 0,
    orders: []
  },
  {
    id: 'admin2',
    email: 'manager@restaurant.com',
    name: 'Manager Restaurant',
    role: 'admin',
    totalSpent: 0,
    orders: []
  }
];

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>(defaultUsers);

  useEffect(() => {
    const savedUsers = localStorage.getItem('restaurant_users');
    if (savedUsers) {
      setUsers(JSON.parse(savedUsers));
    }

    const savedUser = localStorage.getItem('restaurant_current_user');
    if (savedUser) {
      const userData = JSON.parse(savedUser);
      setUser(userData);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('restaurant_users', JSON.stringify(users));
  }, [users]);

  const login = async (email: string, password: string): Promise<boolean> => {
    const foundUser = users.find(u => u.email === email);
    if (foundUser) {
      setUser(foundUser);
      localStorage.setItem('restaurant_current_user', JSON.stringify(foundUser));
      return true;
    }
    return false;
  };

  const register = async (email: string, password: string, name: string): Promise<boolean> => {
    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
      return false;
    }

    const newUser: User = {
      id: Date.now().toString(),
      email,
      name,
      role: 'user',
      totalSpent: 0,
      orders: []
    };

    setUsers([...users, newUser]);
    setUser(newUser);
    localStorage.setItem('restaurant_current_user', JSON.stringify(newUser));
    return true;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('restaurant_current_user');
  };

  const addOrder = (orderData: Omit<Order, 'id' | 'date'>) => {
    if (!user) return;

    const newOrder: Order = {
      ...orderData,
      id: Date.now().toString(),
      date: new Date().toISOString().split('T')[0]
    };

    const updatedUser = {
      ...user,
      orders: [...user.orders, newOrder],
      totalSpent: user.totalSpent + orderData.total
    };

    setUser(updatedUser);
    setUsers(users.map(u => u.id === user.id ? updatedUser : u));
    localStorage.setItem('restaurant_current_user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider value={{
      user,
      login,
      register,
      logout,
      isAuthenticated: !!user,
      addOrder
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};