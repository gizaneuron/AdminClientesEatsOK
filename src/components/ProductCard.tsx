import { useState } from 'react';
import { ChevronDown, Package } from 'lucide-react';
import ProductForm from './ProductForm';
import { Product } from '../types';
import { useApp } from '../context/AppContext';

interface ProductCardProps {
  clientId: string;
  product: Product;
  existingCategories: string[];
}

export default function ProductCard({
  clientId,
  product,
  existingCategories,
}: ProductCardProps) {
  const { updateProduct } = useApp();
  const [isExpanded, setIsExpanded] = useState(product.id.startsWith('temp-'));

  const handleSave = (updatedProduct: Product) => {
    if (updatedProduct.id.startsWith('temp-')) {
      const finalProduct = {
        ...updatedProduct,
        id: crypto.randomUUID(),
        created_at: new Date().toISOString()
      };
      updateProduct(clientId, product.id, finalProduct);
    } else {
      updateProduct(clientId, product.id, updatedProduct);
    }
    setIsExpanded(false);
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'Listo':
        return 'bg-green-100 text-green-800';
      case 'Eliminado':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      <button
        type="button"
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center space-x-4">
          <div className="p-2 bg-gray-100 rounded-lg">
            <Package className="h-6 w-6 text-gray-600" />
          </div>
          <div className="text-left">
            <h3 className="font-semibold text-gray-900">
              {product.name || 'Nuevo producto'}
            </h3>
            <div className="flex items-center space-x-3 mt-1">
              {product.category && (
                <span className="text-sm text-gray-500">{product.category}</span>
              )}
              {product.price !== undefined && (
                <span className="text-sm font-medium text-primary">
                  ${product.price.toFixed(2)}
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          {product.status && (
            <span className={`px-3 py-1 text-xs font-semibold rounded-full ${getStatusColor(product.status)}`}>
              {product.status}
            </span>
          )}
          <ChevronDown
            className={`h-5 w-5 text-gray-400 transition-transform ${
              isExpanded ? 'rotate-180' : ''
            }`}
          />
        </div>
      </button>

      <ProductForm
        product={product}
        existingCategories={existingCategories}
        onSave={handleSave}
        isExpanded={isExpanded}
      />
    </div>
  );
}
