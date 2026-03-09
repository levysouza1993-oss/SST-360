import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Wifi, WifiOff, RefreshCw } from 'lucide-react';

interface SyncItem {
  id: string;
  type: 'CHECKLIST' | 'APR' | 'DDS' | 'PGR';
  payload: any;
  timestamp: number;
}

interface SyncContextType {
  isOnline: boolean;
  toggleOnline: () => void;
  queue: SyncItem[];
  addToQueue: (type: SyncItem['type'], payload: any) => void;
  syncNow: () => Promise<void>;
  isSyncing: boolean;
}

const SyncContext = createContext<SyncContextType | undefined>(undefined);

export function SyncProvider({ children }: { children: ReactNode }) {
  const [isOnline, setIsOnline] = useState(true);
  const [queue, setQueue] = useState<SyncItem[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);

  // Load queue from localStorage on mount
  useEffect(() => {
    const savedQueue = localStorage.getItem('@sst360_sync_queue');
    if (savedQueue) {
      try {
        setQueue(JSON.parse(savedQueue));
      } catch (e) {
        console.error('Failed to parse sync queue', e);
      }
    }
  }, []);

  // Save queue to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('@sst360_sync_queue', JSON.stringify(queue));
  }, [queue]);

  const toggleOnline = () => {
    setIsOnline(prev => !prev);
  };

  const addToQueue = (type: SyncItem['type'], payload: any) => {
    const newItem: SyncItem = {
      id: Math.random().toString(36).substring(7),
      type,
      payload,
      timestamp: Date.now(),
    };
    setQueue(prev => [...prev, newItem]);
  };

  const syncNow = async () => {
    if (!isOnline || queue.length === 0 || isSyncing) return;

    setIsSyncing(true);
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    try {
      // Process checklists
      const checklists = queue.filter(item => item.type === 'CHECKLIST');
      for (const item of checklists) {
        await fetch('/api/checklists', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(item.payload)
        });
      }

      // Process APRs
      const aprs = queue.filter(item => item.type === 'APR');
      for (const item of aprs) {
        await fetch('/api/apr', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(item.payload)
        });
      }

      // Process DDS
      const dds = queue.filter(item => item.type === 'DDS');
      for (const item of dds) {
        await fetch('/api/dds', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(item.payload)
        });
      }

      // Process PGR
      const pgrs = queue.filter(item => item.type === 'PGR');
      for (const item of pgrs) {
        await fetch('/api/pgr', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(item.payload)
        });
      }

      // Clear queue on success
      setQueue([]);
      alert('Sincronização concluída com sucesso!');
    } catch (error) {
      console.error('Sync failed', error);
      alert('Erro ao sincronizar dados. Tentaremos novamente mais tarde.');
    } finally {
      setIsSyncing(false);
    }
  };

  // Auto-sync when coming back online
  useEffect(() => {
    if (isOnline && queue.length > 0) {
      syncNow();
    }
  }, [isOnline]);

  return (
    <SyncContext.Provider value={{ isOnline, toggleOnline, queue, addToQueue, syncNow, isSyncing }}>
      {children}
      
      {/* Floating Sync Status Indicator */}
      <div className="fixed bottom-4 right-4 flex flex-col items-end gap-2 z-50">
        {queue.length > 0 && (
          <button 
            onClick={syncNow}
            disabled={!isOnline || isSyncing}
            className={`flex items-center gap-2 px-4 py-2 rounded-full shadow-lg text-sm font-medium transition-all ${
              isOnline 
                ? 'bg-indigo-600 text-white hover:bg-indigo-700' 
                : 'bg-slate-200 text-slate-500 cursor-not-allowed'
            }`}
          >
            <RefreshCw size={16} className={isSyncing ? 'animate-spin' : ''} />
            {isSyncing ? 'Sincronizando...' : `${queue.length} pendente(s)`}
          </button>
        )}
        
        <button 
          onClick={toggleOnline}
          className={`flex items-center gap-2 px-4 py-2 rounded-full shadow-lg text-sm font-medium transition-all ${
            isOnline ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
          }`}
        >
          {isOnline ? <Wifi size={16} /> : <WifiOff size={16} />}
          {isOnline ? 'Online' : 'Offline Mode'}
        </button>
      </div>
    </SyncContext.Provider>
  );
}

export const useSync = () => {
  const context = useContext(SyncContext);
  if (context === undefined) {
    throw new Error('useSync must be used within a SyncProvider');
  }
  return context;
};
