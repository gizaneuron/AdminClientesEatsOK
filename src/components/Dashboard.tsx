import { Search, Plus } from 'lucide-react';
import { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import EmptyState from './EmptyState';
import ClientModal from './ClientModal';
import ClientView from './ClientView';
import UsersManagement from './UsersManagement';
import { Client } from '../types';
import { useApp } from '../context/AppContext';
import { useUser } from '../context/UserContext';

export default function Dashboard() {
  const { clients, addClient, updateClient, migrateExistingData } = useApp();
  const { currentUser } = useUser();
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentView, setCurrentView] = useState<'clients' | 'users'>('clients');

  useEffect(() => {
    if (currentUser) {
      migrateExistingData(currentUser.id);
    }
  }, [currentUser, migrateExistingData]);

  const handleCreateClient = async (name: string, status: string) => {
    if (currentUser) {
      addClient(name, status, currentUser.id);
      setIsModalOpen(false);
    }
  };

  const handleClientClick = (client: Client) => {
    setSelectedClient(client);
  };

  const handleBackFromClient = () => {
    setSelectedClient(null);
  };

  const handleNavigate = (view: string) => {
    setSelectedClient(null);
    setCurrentView(view as 'clients' | 'users');
  };

  const handleStatusChange = (clientId: string, newStatus: string, e: React.MouseEvent) => {
    e.stopPropagation();
    updateClient(clientId, { status: newStatus });
  };

  const filteredClients = clients.filter((client) =>
    client.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (currentView === 'users') {
    return <UsersManagement onNavigate={handleNavigate} />;
  }

  if (selectedClient) {
    return <ClientView client={selectedClient} onBack={() => handleBackFromClient()} onNavigate={handleNavigate} />;
  }

  const statusCounts = {
    total: clients.length,
    pending: clients.filter(c => c.status === 'Pendiente').length,
    inProgress: clients.filter(c => c.status === 'En proceso').length,
    completed: clients.filter(c => c.status === 'Finalizado').length,
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar currentView={currentView} onNavigate={handleNavigate} />

      <main className="flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
          <div className="lg:hidden mb-16" />

          <Header />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-gray-100 rounded-lg">
                  <svg className="h-6 w-6 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Pendientes</p>
                  <p className="text-3xl font-bold text-gray-900">{statusCounts.pending}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-blue-50 rounded-lg">
                  <svg className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm text-gray-600">En Proceso</p>
                  <p className="text-3xl font-bold text-gray-900">{statusCounts.inProgress}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-green-50 rounded-lg">
                  <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Finalizados</p>
                  <p className="text-3xl font-bold text-gray-900">{statusCounts.completed}</p>
                </div>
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
                placeholder="Buscar por nombre..."
              />
            </div>
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center justify-center space-x-2 bg-primary text-white px-6 py-3 rounded-lg font-medium hover:bg-green-600 transition-colors whitespace-nowrap"
            >
              <Plus className="h-5 w-5" />
              <span>Crear Cliente</span>
            </button>
          </div>

          {filteredClients.length === 0 && searchQuery === '' ? (
            <EmptyState onCreateClient={() => setIsModalOpen(true)} />
          ) : filteredClients.length === 0 ? (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
              <p className="text-gray-600">No se encontraron resultados</p>
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Nombre
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Estatus
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredClients.map((client) => (
                    <tr
                      key={client.id}
                      onClick={() => handleClientClick(client)}
                      className="hover:bg-gray-50 cursor-pointer transition-colors"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{client.name}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <select
                          value={client.status}
                          onChange={(e) => handleStatusChange(client.id, e.target.value, e as any)}
                          onClick={(e) => e.stopPropagation()}
                          className={`px-3 py-1 text-xs font-semibold rounded-full border-0 focus:ring-2 focus:ring-offset-1 transition-colors cursor-pointer ${
                            client.status === 'Finalizado'
                              ? 'bg-green-100 text-green-800 focus:ring-green-500'
                              : client.status === 'En proceso'
                              ? 'bg-blue-100 text-blue-800 focus:ring-blue-500'
                              : 'bg-gray-100 text-gray-800 focus:ring-gray-500'
                          }`}
                        >
                          <option value="Pendiente">Pendiente</option>
                          <option value="En proceso">En proceso</option>
                          <option value="Finalizado">Finalizado</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      <ClientModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleCreateClient}
      />
    </div>
  );
}
