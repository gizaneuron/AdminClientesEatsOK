import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Plus } from 'lucide-react';

interface CategorySelectProps {
  value: string;
  onChange: (value: string) => void;
  existingCategories: string[];
  disabled?: boolean;
}

export default function CategorySelect({ value, onChange, existingCategories, disabled = false }: CategorySelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredCategories = existingCategories.filter(cat =>
    cat.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSelect = (category: string) => {
    onChange(category);
    setIsOpen(false);
    setSearchQuery('');
  };

  const handleCreateNew = () => {
    if (searchQuery.trim()) {
      onChange(searchQuery.trim());
      setSearchQuery('');
      setIsOpen(false);
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent text-left flex items-center justify-between bg-white disabled:bg-gray-100 disabled:cursor-not-allowed"
        disabled={disabled}
      >
        <span className={value ? 'text-gray-900' : 'text-gray-500'}>
          {value || 'Selecciona o crea una categoría'}
        </span>
        <ChevronDown className={`h-5 w-5 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute z-10 w-full mt-2 bg-white border border-gray-200 rounded-lg shadow-lg max-h-64 overflow-hidden">
          <div className="p-2 border-b border-gray-200">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar o crear categoría..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              autoFocus
            />
          </div>

          <div className="max-h-48 overflow-y-auto">
            {filteredCategories.length > 0 ? (
              filteredCategories.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => handleSelect(category)}
                  className="w-full px-4 py-2 text-left hover:bg-gray-50 transition-colors"
                >
                  {category}
                </button>
              ))
            ) : searchQuery && (
              <div className="px-4 py-2 text-gray-500 text-sm">
                No se encontraron categorías
              </div>
            )}

            {searchQuery && !filteredCategories.includes(searchQuery) && (
              <button
                type="button"
                onClick={handleCreateNew}
                className="w-full px-4 py-2 text-left hover:bg-primary hover:bg-opacity-10 transition-colors border-t border-gray-200 flex items-center space-x-2 text-primary font-medium"
              >
                <Plus className="h-4 w-4" />
                <span>Crear "{searchQuery}"</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
