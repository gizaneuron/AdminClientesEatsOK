import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Client, Product } from '../types';
import { storage } from '../lib/storage';

interface AppContextType {
  clients: Client[];
  categories: string[];
  addClient: (name: string, status: string, createdBy: string) => void;
  updateClient: (clientId: string, updates: Partial<Client>) => void;
  getClient: (clientId: string) => Client | undefined;
  addProduct: (clientId: string, product: Product) => void;
  updateProduct: (clientId: string, productId: string, updates: Partial<Product>) => void;
  deleteProduct: (clientId: string, productId: string) => void;
  addCategory: (category: string) => void;
  migrateExistingData: (currentUserId: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [clients, setClients] = useState<Client[]>([]);
  const [categories, setCategories] = useState<string[]>([]);

  useEffect(() => {
    const data = storage.getData();
    setClients(data.clients);
    setCategories(data.categories);
  }, []);

  useEffect(() => {
    storage.saveData({ clients, categories });
  }, [clients, categories]);

  const addClient = (name: string, status: string, createdBy: string) => {
    const newClient: Client = {
      id: crypto.randomUUID(),
      name,
      status,
      products: [],
      created_at: new Date().toISOString(),
      created_by: createdBy
    };
    setClients(prev => [newClient, ...prev]);
  };

  const migrateExistingData = (currentUserId: string) => {
    setClients(prev => prev.map(client => ({
      ...client,
      created_by: client.created_by || currentUserId,
      products: client.products.map(product => ({
        ...product,
        created_by: product.created_by || currentUserId
      }))
    })));
  };

  const updateClient = (clientId: string, updates: Partial<Client>) => {
    setClients(prev => prev.map(client =>
      client.id === clientId ? { ...client, ...updates, updated_at: new Date().toISOString() } : client
    ));
  };

  const getClient = (clientId: string) => {
    return clients.find(c => c.id === clientId);
  };

  const addProduct = (clientId: string, product: Product) => {
    setClients(prev => prev.map(client =>
      client.id === clientId
        ? { ...client, products: [product, ...client.products], updated_at: new Date().toISOString() }
        : client
    ));

    if (product.category && !categories.includes(product.category)) {
      setCategories(prev => [...prev, product.category]);
    }
  };

  const updateProduct = (clientId: string, productId: string, updates: Partial<Product>) => {
    setClients(prev => prev.map(client =>
      client.id === clientId
        ? {
            ...client,
            products: client.products.map(product =>
              product.id === productId
                ? {
                    ...product,
                    ...updates,
                    updated_at: new Date().toISOString(),
                    id: updates.id || product.id
                  }
                : product
            ),
            updated_at: new Date().toISOString()
          }
        : client
    ));

    if (updates.category && !categories.includes(updates.category)) {
      setCategories(prev => [...prev, updates.category]);
    }
  };

  const deleteProduct = (clientId: string, productId: string) => {
    setClients(prev => prev.map(client =>
      client.id === clientId
        ? {
            ...client,
            products: client.products.filter(p => p.id !== productId),
            updated_at: new Date().toISOString()
          }
        : client
    ));
  };

  const addCategory = (category: string) => {
    if (category && !categories.includes(category)) {
      setCategories(prev => [...prev, category]);
    }
  };

  return (
    <AppContext.Provider
      value={{
        clients,
        categories,
        addClient,
        updateClient,
        getClient,
        addProduct,
        updateProduct,
        deleteProduct,
        addCategory,
        migrateExistingData
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
