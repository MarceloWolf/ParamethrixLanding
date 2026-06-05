"use client";

import React, { useState, useEffect } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { 
  LogOut, 
  Search, 
  Download, 
  Loader2, 
  MailOpen, 
  CheckCircle, 
  Inbox, 
  Eye, 
  RefreshCw, 
  Key,
  Database
} from 'lucide-react';

interface ContactMessage {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneCountryCode: string;
  phoneNumber: string;
  message: string;
  status: 'unread' | 'read' | 'replied';
  createdAt: string;
}

export default function AdminDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();

  // Messages State
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Modal State
  const [activeMessage, setActiveMessage] = useState<ContactMessage | null>(null);
  const [statusUpdating, setStatusUpdating] = useState(false);

  // Authenticate & Redirect checks
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/admin/login');
    } else if (status === 'authenticated' && session?.user) {
      const mustChange = (session.user as any).mustChangePassword;
      const changedAt = (session.user as any).passwordChangedAt;
      
      const lastChanged = new Date(changedAt);
      const now = new Date();
      const diffDays = Math.floor((now.getTime() - lastChanged.getTime()) / (1000 * 60 * 60 * 24));

      if (mustChange) {
        router.push('/admin/change-password?first=true');
      } else if (diffDays >= 365) {
        router.push('/admin/change-password?expired=true');
      }
    }
  }, [status, session, router]);

  const fetchMessages = async () => {
    if (status !== 'authenticated') return;
    setLoading(true);
    try {
      const queryParams = new URLSearchParams();
      if (statusFilter !== 'all') queryParams.append('status', statusFilter);
      if (search.trim()) queryParams.append('search', search);

      const res = await fetch(`/api/admin/messages?${queryParams.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data);
      }
    } catch (err) {
      console.error('Error fetching messages:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, [status, statusFilter, search]);

  const handleUpdateStatus = async (messageId: string, newStatus: 'unread' | 'read' | 'replied') => {
    setStatusUpdating(true);
    try {
      const res = await fetch(`/api/admin/messages/${messageId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });

      if (res.ok) {
        const updated = await res.json();
        // Update list
        setMessages(prev => prev.map(m => m.id === messageId ? updated : m));
        // Update active message modal view
        if (activeMessage?.id === messageId) {
          setActiveMessage(updated);
        }
      }
    } catch (err) {
      console.error('Error updating status:', err);
    } finally {
      setStatusUpdating(false);
    }
  };

  const handleExportCSV = () => {
    window.open('/api/admin/messages/export', '_blank');
  };

  const getStatusBadge = (s: string) => {
    switch (s) {
      case 'unread':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400 border border-amber-100 dark:border-amber-900/50">
            No Leído
          </span>
        );
      case 'read':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700 dark:bg-blue-950/20 dark:text-blue-400 border border-blue-100 dark:border-blue-900/50">
            Leído
          </span>
        );
      case 'replied':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/50">
            Atendido
          </span>
        );
      default:
        return null;
    }
  };

  if (status === 'loading' || status === 'unauthenticated') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-950">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex flex-col font-sans">
      
      {/* 1. Header Admin Bar */}
      <header className="sticky top-0 z-20 w-full border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-900 shadow-md">
            <svg viewBox="0 0 100 100" className="h-6 w-6 fill-white stroke-white stroke-[2]">
              <path d="M 30,20 L 30,80 M 30,20 L 55,20 C 68,20 68,44 55,44 L 30,44" />
              <path d="M 45,44 L 75,80 M 75,44 L 48,76" />
            </svg>
          </div>
          <div>
            <h1 className="text-sm font-bold text-gray-900 dark:text-white">Paramethrix Backoffice</h1>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Bandeja de Entrada de Leads</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-gray-500 dark:text-gray-400 font-medium hidden sm:inline">
            Conectado como: <strong className="text-gray-700 dark:text-gray-200">{session?.user?.email}</strong>
          </span>
          <button
            onClick={() => router.push('/admin/change-password')}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-950"
            title="Cambiar Contraseña"
          >
            <Key className="w-4 h-4" />
          </button>
          <button
            onClick={() => signOut({ callbackUrl: '/admin/login' })}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-950/40"
            title="Cerrar Sesión"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* 2. Main Dashboard Page */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8 flex flex-col gap-6">
        
        {/* Metric Summary Banner */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-gray-200/50 dark:border-gray-800/50 bg-white dark:bg-gray-900 p-5 flex items-center gap-4 shadow-sm">
            <div className="h-10 w-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
              <Inbox className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">No Leídos</p>
              <h3 className="text-2xl font-extrabold text-gray-900 dark:text-white mt-1">
                {messages.filter(m => m.status === 'unread').length}
              </h3>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200/50 dark:border-gray-800/50 bg-white dark:bg-gray-900 p-5 flex items-center gap-4 shadow-sm">
            <div className="h-10 w-10 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center">
              <Eye className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Leídos</p>
              <h3 className="text-2xl font-extrabold text-gray-900 dark:text-white mt-1">
                {messages.filter(m => m.status === 'read').length}
              </h3>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200/50 dark:border-gray-800/50 bg-white dark:bg-gray-900 p-5 flex items-center gap-4 shadow-sm">
            <div className="h-10 w-10 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
              <CheckCircle className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Atendidos</p>
              <h3 className="text-2xl font-extrabold text-gray-900 dark:text-white mt-1">
                {messages.filter(m => m.status === 'replied').length}
              </h3>
            </div>
          </div>
        </div>

        {/* Filters and Actions Bar */}
        <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4">
          <div className="flex flex-col sm:flex-row gap-3 flex-1">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-gray-400 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar por nombre o correo..."
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-950 dark:text-white outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            {/* Status Filter Dropdown */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-3 py-2.5 text-sm font-semibold text-gray-700 dark:text-gray-200 outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="all">Todos los estados</option>
              <option value="unread">No Leídos</option>
              <option value="read">Leídos</option>
              <option value="replied">Atendidos</option>
            </select>
          </div>

          <div className="flex gap-2">
            <button
              onClick={fetchMessages}
              className="inline-flex items-center justify-center h-10 w-10 rounded-xl border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors shadow-sm"
              title="Refrescar"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              onClick={handleExportCSV}
              className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-blue-600 text-white font-bold text-xs shadow-md hover:bg-blue-700 transition-all"
            >
              <Download className="w-4 h-4" />
              <span>Exportar Leads</span>
            </button>
          </div>
        </div>

        {/* Message Table Card */}
        <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 overflow-hidden shadow-sm flex flex-col flex-1">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 flex-1">
              <Loader2 className="w-8 h-8 text-blue-600 animate-spin mb-2" />
              <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">Cargando bandeja...</span>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 flex-1 text-center">
              <Inbox className="w-12 h-12 text-gray-300 dark:text-gray-700 mb-3" />
              <h3 className="text-base font-bold text-gray-800 dark:text-gray-200 font-sans">Bandeja de entrada vacía</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 max-w-xs mt-1">No se encontraron mensajes de contacto que coincidan con los filtros seleccionados.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/50">
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Fecha</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Nombre Completo</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Email</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Teléfono</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Estado</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800/50">
                  {messages.map(msg => (
                    <tr 
                      key={msg.id}
                      className="hover:bg-gray-50/50 dark:hover:bg-gray-900/20 cursor-pointer transition-colors"
                      onClick={() => {
                        setActiveMessage(msg);
                        // Auto-mark as read if unread
                        if (msg.status === 'unread') {
                          handleUpdateStatus(msg.id, 'read');
                        }
                      }}
                    >
                      <td className="px-6 py-4 text-sm font-medium text-gray-500 dark:text-gray-400">
                        {new Date(msg.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-sm font-bold text-gray-900 dark:text-white">
                        {msg.firstName} {msg.lastName}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">
                        {msg.email}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300 font-mono">
                        ({msg.phoneCountryCode}) {msg.phoneNumber}
                      </td>
                      <td className="px-6 py-4">
                        {getStatusBadge(msg.status)}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveMessage(msg);
                            if (msg.status === 'unread') {
                              handleUpdateStatus(msg.id, 'read');
                            }
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-950 text-xs font-semibold text-gray-700 dark:text-gray-200 transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Ver</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* 3. Detail Dialog/Modal Overlay */}
      {activeMessage && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm"
          onClick={() => setActiveMessage(null)}
        >
          <div 
            className="w-full max-w-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[85vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-6 py-5 border-b border-gray-200 dark:border-gray-800 flex justify-between items-center bg-gray-50/50 dark:bg-gray-900/50">
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Detalle de Lead</h3>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-0.5">Fecha: {new Date(activeMessage.createdAt).toLocaleString()}</p>
              </div>
              <button 
                onClick={() => setActiveMessage(null)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 flex flex-col gap-6 overflow-y-auto">
              {/* User details card */}
              <div className="grid grid-cols-2 gap-4 border-b border-gray-100 dark:border-gray-800 pb-4">
                <div>
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Nombre completo</span>
                  <p className="text-sm font-bold text-gray-900 dark:text-white mt-1">{activeMessage.firstName} {activeMessage.lastName}</p>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Estado de gestión</span>
                  <p className="mt-1">{getStatusBadge(activeMessage.status)}</p>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Correo electrónico</span>
                  <p className="text-sm font-medium text-blue-600 dark:text-blue-400 mt-1">{activeMessage.email}</p>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Teléfono</span>
                  <p className="text-sm font-mono text-gray-800 dark:text-gray-200 mt-1">({activeMessage.phoneCountryCode}) {activeMessage.phoneNumber}</p>
                </div>
              </div>

              {/* Message content */}
              <div>
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Consulta / Mensaje</span>
                <div className="mt-2 p-4 rounded-2xl bg-gray-50 dark:bg-gray-950 border border-gray-200/50 dark:border-gray-850/50 text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
                  {activeMessage.message || 'Sin mensaje provisto.'}
                </div>
              </div>

              {/* Status Update Actions */}
              <div className="flex flex-col gap-2 pt-2">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Marcar como</span>
                <div className="flex gap-2">
                  <button
                    disabled={statusUpdating || activeMessage.status === 'unread'}
                    onClick={() => handleUpdateStatus(activeMessage.id, 'unread')}
                    className="flex-1 px-3 py-2 text-xs font-bold rounded-xl border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-950 disabled:opacity-50 text-gray-700 dark:text-gray-300"
                  >
                    No Leído
                  </button>
                  <button
                    disabled={statusUpdating || activeMessage.status === 'read'}
                    onClick={() => handleUpdateStatus(activeMessage.id, 'read')}
                    className="flex-1 px-3 py-2 text-xs font-bold rounded-xl border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-950 disabled:opacity-50 text-blue-600 dark:text-blue-400"
                  >
                    Leído
                  </button>
                  <button
                    disabled={statusUpdating || activeMessage.status === 'replied'}
                    onClick={() => handleUpdateStatus(activeMessage.id, 'replied')}
                    className="flex-1 px-3 py-2 text-xs font-bold rounded-xl border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-950 disabled:opacity-50 text-emerald-600 dark:text-emerald-400"
                  >
                    Atendido
                  </button>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-800 flex justify-end bg-gray-50/50 dark:bg-gray-900/50">
              <button 
                onClick={() => setActiveMessage(null)}
                className="px-5 py-2 text-xs font-bold rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 text-gray-700 dark:text-gray-200"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
