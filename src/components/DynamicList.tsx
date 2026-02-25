import { Plus, X } from 'lucide-react';

interface DynamicListProps {
  label: string;
  items: string[];
  onChange: (items: string[]) => void;
  placeholder?: string;
  disabled?: boolean;
}

export default function DynamicList({ label, items, onChange, placeholder, disabled = false }: DynamicListProps) {
  const handleAdd = () => {
    onChange([...items, '']);
  };

  const handleRemove = (index: number) => {
    onChange(items.filter((_, i) => i !== index));
  };

  const handleChange = (index: number, value: string) => {
    const newItems = [...items];
    newItems[index] = value;
    onChange(newItems);
  };

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>
      <div className="space-y-2">
        {items.map((item, index) => (
          <div key={index} className="flex gap-2">
            <input
              type="text"
              value={item}
              onChange={(e) => handleChange(index, e.target.value)}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
              placeholder={placeholder || 'Ingrese un valor...'}
              disabled={disabled}
            />
            {!disabled && (
              <button
                type="button"
                onClick={() => handleRemove(index)}
                className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            )}
          </div>
        ))}
        {!disabled && (
          <button
            type="button"
            onClick={handleAdd}
            className="flex items-center space-x-2 text-primary hover:text-green-600 font-medium transition-colors"
          >
            <Plus className="h-5 w-5" />
            <span>Agregar</span>
          </button>
        )}
      </div>
    </div>
  );
}
