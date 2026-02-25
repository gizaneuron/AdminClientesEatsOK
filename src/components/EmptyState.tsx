import { UserPlus } from 'lucide-react';

interface EmptyStateProps {
  onCreateClient: () => void;
}

export default function EmptyState({ onCreateClient }: EmptyStateProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
      <div className="flex justify-center mb-4">
        <div className="p-4 bg-gray-100 rounded-full">
          <UserPlus className="h-12 w-12 text-gray-400" />
        </div>
      </div>
      <p className="text-lg text-gray-600 mb-6">No hay clientes registrados</p>
      <button
        onClick={onCreateClient}
        className="bg-primary text-white px-6 py-3 rounded-lg font-medium hover:bg-green-600 transition-colors"
      >
        Crear primer cliente
      </button>
    </div>
  );
}
