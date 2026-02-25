import { useState } from 'react';
import { ArrowLeft, Plus, Search, FileDown, FileText, Lock } from 'lucide-react';
import ProductCard from './ProductCard';
import Sidebar from './Sidebar';
import { Client, Product } from '../types';
import { useApp } from '../context/AppContext';
import { useUser } from '../context/UserContext';
import { downloadAllClientImages, generateClientPDF } from '../lib/export';

interface ClientViewProps {
  client: Client;
  onBack: () => void;
  onNavigate?: (view: string) => void;
}

export default function ClientView({ client, onBack, onNavigate }: ClientViewProps) {
  const { clients, addProduct, categories } = useApp();
  const { currentUser, canEdit } = useUser();
  const currentClient = clients.find(c => c.id === client.id) || client;
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  const canEditClient = canEdit(client.created_by);

  const handleAddProduct = () => {
    if (!currentUser) return;

    const newProduct: Product = {
      id: `temp-${Date.now()}`,
      client_id: client.id,
      name: '',
      category: '',
      description: '',
      base_price: 0,
      must_select: '',
      optional_select: '',
      notes: '',
      status: 'Pendiente',
      created_by: currentUser.id,
      created_at: new Date().toISOString()
    };
    addProduct(client.id, newProduct);
  };

  const handleDownloadAllImages = () => {
    downloadAllClientImages(currentClient);
  };

  const handleGeneratePDF = () => {
    generateClientPDF(currentClient);
  };

  const totalImages = currentClient.products.reduce((sum, p) => sum + (p.images?.length || 0), 0);

  const products = currentClient?.products || [];
  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !categoryFilter || product.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Terminado':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar currentView="clients" onNavigate={onNavigate} />

      <main className="flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
          <div className="lg:hidden mb-16" />

          <div className="mb-8">
          <button
            onClick={onBack}
            className="flex items-center space-x-2 text-white bg-primary hover:bg-green-600 px-4 py-2 rounded-lg font-medium transition-colors mb-4"
          >
            <ArrowLeft className="h-5 w-5" />
            <span>Volver</span>
          </button>

          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{client.name}</h1>
              <div className="flex items-center gap-2">
                <span className={`inline-block px-3 py-1 text-sm font-semibold rounded-full ${getStatusColor(client.status)}`}>
                  {client.status}
                </span>
                {!canEditClient && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-600">
                    <Lock className="h-3 w-3" />
                    Solo lectura
                  </span>
                )}
              </div>
            </div>
            <div className="flex gap-3">
              {totalImages > 0 && (
                <button
                  onClick={handleDownloadAllImages}
                  className="flex items-center space-x-2 bg-gray-700 text-white px-4 py-2 rounded-lg font-medium hover:bg-gray-800 transition-colors"
                >
                  <FileDown className="h-5 w-5" />
                  <span>Descargar imagenes</span>
                </button>
              )}
              {products.length > 0 && (
                <button
                  onClick={handleGeneratePDF}
                  className="flex items-center space-x-2 bg-red-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-red-700 transition-colors"
                >
                  <FileText className="h-5 w-5" />
                  <span>Descargar PDF</span>
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="mb-6 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              placeholder="Buscar productos..."
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
          >
            <option value="">Todas las categorías</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          <button
            onClick={handleAddProduct}
            className="flex items-center justify-center space-x-2 bg-primary text-white px-6 py-3 rounded-lg font-medium hover:bg-green-600 transition-colors whitespace-nowrap"
          >
            <Plus className="h-5 w-5" />
            <span>Agregar producto</span>
          </button>
        </div>

        <div className="space-y-4">
          {filteredProducts.length === 0 ? (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
              <p className="text-lg text-gray-600 mb-4">No hay productos registrados</p>
              <button
                onClick={handleAddProduct}
                className="bg-primary text-white px-6 py-3 rounded-lg font-medium hover:bg-green-600 transition-colors"
              >
                Agregar primer producto
              </button>
            </div>
          ) : (
            filteredProducts.map(product => (
              <ProductCard
                key={product.id}
                clientId={client.id}
                product={product}
                existingCategories={categories}
              />
            ))
          )}
        </div>
        </div>
      </main>
    </div>
  );
}
