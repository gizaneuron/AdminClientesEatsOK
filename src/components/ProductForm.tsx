import { useState, useEffect } from 'react';
import { Plus, Trash2, Save, Lock } from 'lucide-react';
import CategorySelect from './CategorySelect';
import ImageUpload from './ImageUpload';
import DynamicList from './DynamicList';
import ExportButtons from './ExportButtons';
import { Product, ProductExtra } from '../types';
import { useUser } from '../context/UserContext';

interface ProductFormProps {
  product: Product;
  existingCategories: string[];
  onSave: (product: Product) => void;
  onCancel?: () => void;
  isExpanded: boolean;
}

export default function ProductForm({
  product,
  existingCategories,
  onSave,
  onCancel,
  isExpanded,
}: ProductFormProps) {
  const { canEdit } = useUser();
  const [formData, setFormData] = useState<Product>(product);
  const [extras, setExtras] = useState<ProductExtra[]>(product.extras || []);

  const canEditProduct = canEdit(product.created_by);

  useEffect(() => {
    if (!isExpanded) {
      setFormData(product);
      setExtras(product.extras || []);
    }
  }, [product, isExpanded]);

  const handleAddExtra = () => {
    setExtras([
      ...extras,
      {
        id: `temp-${Date.now()}`,
        name: '',
        price: 0,
      },
    ]);
  };

  const handleRemoveExtra = (index: number) => {
    setExtras(extras.filter((_, i) => i !== index));
  };

  const handleExtraChange = (index: number, field: 'name' | 'price', value: string | number) => {
    const updated = [...extras];
    updated[index] = { ...updated[index], [field]: value };
    setExtras(updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ ...formData, extras });
  };

  if (!isExpanded) return null;

  return (
    <form onSubmit={handleSubmit} className="space-y-6 p-6 bg-gray-50 rounded-lg border border-gray-200">
      {!canEditProduct && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-center gap-2">
          <Lock className="h-5 w-5 text-yellow-600" />
          <p className="text-sm text-yellow-800 font-medium">
            Solo puedes ver este producto. No tienes permisos para editarlo.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Nombre del producto *
          </label>
          <input
            type="text"
            value={formData.name || ''}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
            placeholder="Ej: Hamburguesa Clásica"
            required
            disabled={!canEditProduct}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Categoría *
          </label>
          <CategorySelect
            value={formData.category || ''}
            onChange={(value) => setFormData({ ...formData, category: value })}
            existingCategories={existingCategories}
            disabled={!canEditProduct}
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Presentación (cantidad, peso, tamaño)
        </label>
        <input
          type="text"
          value={formData.presentation || formData.subcategory || ''}
          onChange={(e) => setFormData({ ...formData, presentation: e.target.value })}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
          placeholder="Ej: 500g, Porción individual, Grande"
          disabled={!canEditProduct}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Descripción
        </label>
        <textarea
          value={formData.description || ''}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
          placeholder="Describe el producto..."
          rows={3}
          disabled={!canEditProduct}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Precio base
        </label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
          <input
            type="number"
            step="0.01"
            min="0"
            value={formData.price || 0}
            onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
            className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
            disabled={!canEditProduct}
          />
        </div>
      </div>

      <DynamicList
        label="¿Qué debo seleccionar? (Requerido)"
        items={formData.requiredSelections || []}
        onChange={(items) => setFormData({ ...formData, requiredSelections: items })}
        placeholder="Ej: Tamaño, tipo de pan, punto de cocción"
        disabled={!canEditProduct}
      />

      <DynamicList
        label="¿Qué es opcional?"
        items={formData.optionalSelections || []}
        onChange={(items) => setFormData({ ...formData, optionalSelections: items })}
        placeholder="Ej: Extras, salsas, guarniciones"
        disabled={!canEditProduct}
      />

      <div>
        <div className="flex items-center justify-between mb-4">
          <label className="block text-sm font-medium text-gray-700">
            Extras con Precio
          </label>
          {canEditProduct && (
            <button
              type="button"
              onClick={handleAddExtra}
              className="flex items-center space-x-2 text-primary hover:text-green-600 text-sm font-medium"
            >
              <Plus className="h-4 w-4" />
              <span>Agregar extra</span>
            </button>
          )}
        </div>

        <div className="space-y-3">
          {extras.map((extra, index) => (
            <div key={extra.id} className="flex gap-3 items-start">
              <input
                type="text"
                value={extra.name}
                onChange={(e) => handleExtraChange(index, 'name', e.target.value)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                placeholder="Nombre del extra"
                disabled={!canEditProduct}
              />
              <div className="relative w-32">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">$</span>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={extra.price}
                  onChange={(e) => handleExtraChange(index, 'price', parseFloat(e.target.value) || 0)}
                  className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                  disabled={!canEditProduct}
                />
              </div>
              {canEditProduct && (
                <button
                  type="button"
                  onClick={() => handleRemoveExtra(index)}
                  className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 className="h-5 w-5" />
                </button>
              )}
            </div>
          ))}

          {extras.length === 0 && (
            <p className="text-sm text-gray-500 text-center py-4">
              No hay extras. Haz clic en "Agregar extra" para añadir uno.
            </p>
          )}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-4">
          Fotos del producto
        </label>
        <ImageUpload
          images={formData.images || []}
          onChange={(images) => setFormData({ ...formData, images })}
          maxImages={5}
          disabled={!canEditProduct}
        />
        {formData.images && formData.images.length > 0 && (
          <div className="mt-4">
            <ExportButtons product={formData} />
          </div>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Notas
        </label>
        <textarea
          value={formData.notes || ''}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
          placeholder="Agrega notas adicionales sobre el producto..."
          rows={3}
          disabled={!canEditProduct}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Estatus del producto
        </label>
        <select
          value={formData.status || 'Pendiente'}
          onChange={(e) => setFormData({ ...formData, status: e.target.value as Product['status'] })}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
          disabled={!canEditProduct}
        >
          <option value="Pendiente">Pendiente</option>
          <option value="Listo">Listo</option>
          <option value="Eliminado">Eliminado</option>
        </select>
      </div>

      <div className="flex space-x-3 pt-4 border-t border-gray-200">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
          >
            Cancelar
          </button>
        )}
        {canEditProduct && (
          <button
            type="submit"
            className="flex-1 flex items-center justify-center space-x-2 bg-primary text-white px-4 py-3 rounded-lg font-medium hover:bg-green-600 transition-colors"
          >
            <Save className="h-5 w-5" />
            <span>Guardar producto</span>
          </button>
        )}
      </div>
    </form>
  );
}
