import React, { createContext, useContext, useState, useEffect } from 'react';
import { Client, CallNote, CallStatus, Priority, ActivityType, Source } from '@/types';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface ClientContextType {
  clients: Client[];
  addClient: (client: Omit<Client, 'id' | 'createdDate' | 'notes'>) => Promise<void>;
  updateClient: (id: string, updates: Partial<Client>) => Promise<void>;
  deleteClient: (id: string) => Promise<void>;
  addNote: (clientId: string, note: string, status: CallStatus, activityType?: ActivityType) => Promise<void>;
  getClientById: (id: string) => Client | undefined;
  checkDuplicate: (phone: string, email?: string) => Client | null;
}

const ClientContext = createContext<ClientContextType | undefined>(undefined);

export const ClientProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [clients, setClients] = useState<Client[]>([]);

  // Fetch clients from Supabase on mount
  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    try {
      const { data, error } = await supabase
        .from('clients')
        .select('*')
        .order('created_date', { ascending: false });

      if (error) throw error;

      // Map database fields to Client type
      const mappedClients: Client[] = (data || []).map(dbClient => ({
        id: dbClient.id,
        name: dbClient.name,
        phone: dbClient.phone,
        email: dbClient.email || undefined,
        businessName: dbClient.business_name || dbClient.company || undefined,
        place: dbClient.place || undefined,
        source: (dbClient.source as Source) || 'other',
        status: (dbClient.status as CallStatus) || 'interested',
        tags: (dbClient.tags as string[]) || [],
        priority: (dbClient.priority as Priority) || 'warm',
        nextFollowUp: dbClient.next_follow_up || undefined,
        notes: Array.isArray(dbClient.notes) ? (dbClient.notes as unknown as CallNote[]) : [],
        createdDate: dbClient.created_date || new Date().toISOString(),
        lastContactedDate: dbClient.last_contacted_date || undefined,
      }));

      setClients(mappedClients);
    } catch (error) {
      console.error('Error fetching clients:', error);
      toast.error('Failed to load clients');
    }
  };

  const addClient = async (clientData: Omit<Client, 'id' | 'createdDate' | 'notes'>) => {
    try {
      const newId = crypto.randomUUID();
      const { error } = await supabase
        .from('clients')
        .insert({
          id: newId,
          name: clientData.name,
          phone: clientData.phone,
          email: clientData.email || null,
          business_name: clientData.businessName || null,
          place: clientData.place || null,
          source: clientData.source,
          status: clientData.status,
          tags: clientData.tags,
          priority: clientData.priority,
          next_follow_up: clientData.nextFollowUp || null,
          notes: [],
          created_date: new Date().toISOString(),
        });

      if (error) throw error;

      await fetchClients();
      toast.success('Client added successfully');
    } catch (error) {
      console.error('Error adding client:', error);
      toast.error('Failed to add client');
    }
  };

  const updateClient = async (id: string, updates: Partial<Client>) => {
    try {
      const dbUpdates: any = {
        last_contacted_date: new Date().toISOString(),
      };

      if (updates.name) dbUpdates.name = updates.name;
      if (updates.phone) dbUpdates.phone = updates.phone;
      if (updates.email !== undefined) dbUpdates.email = updates.email || null;
      if (updates.businessName !== undefined) dbUpdates.business_name = updates.businessName || null;
      if (updates.place !== undefined) dbUpdates.place = updates.place || null;
      if (updates.source) dbUpdates.source = updates.source;
      if (updates.status) dbUpdates.status = updates.status;
      if (updates.tags) dbUpdates.tags = updates.tags;
      if (updates.priority) dbUpdates.priority = updates.priority;
      if (updates.nextFollowUp !== undefined) dbUpdates.next_follow_up = updates.nextFollowUp || null;
      if (updates.notes) dbUpdates.notes = updates.notes;

      const { error } = await supabase
        .from('clients')
        .update(dbUpdates)
        .eq('id', id);

      if (error) throw error;

      await fetchClients();
      toast.success('Client updated successfully');
    } catch (error) {
      console.error('Error updating client:', error);
      toast.error('Failed to update client');
    }
  };

  const deleteClient = async (id: string) => {
    try {
      const { error } = await supabase
        .from('clients')
        .delete()
        .eq('id', id);

      if (error) throw error;

      await fetchClients();
      toast.success('Client deleted successfully');
    } catch (error) {
      console.error('Error deleting client:', error);
      toast.error('Failed to delete client');
    }
  };

  const addNote = async (clientId: string, note: string, status: CallStatus, activityType: ActivityType = 'note') => {
    try {
      const client = clients.find(c => c.id === clientId);
      if (!client) throw new Error('Client not found');

      const newNote: CallNote = {
        id: crypto.randomUUID(),
        date: new Date().toISOString(),
        note,
        status,
        type: activityType
      };

      const updatedNotes = [...client.notes, newNote];

      const { error } = await supabase
        .from('clients')
        .update({
          notes: updatedNotes as any,
          status,
          last_contacted_date: new Date().toISOString()
        })
        .eq('id', clientId);

      if (error) throw error;

      await fetchClients();
      toast.success('Note added successfully');
    } catch (error) {
      console.error('Error adding note:', error);
      toast.error('Failed to add note');
    }
  };

  const getClientById = (id: string) => {
    return clients.find(client => client.id === id);
  };

  const checkDuplicate = (phone: string, email?: string): Client | null => {
    return clients.find(client => 
      client.phone === phone || (email && client.email === email)
    ) || null;
  };

  return (
    <ClientContext.Provider value={{
      clients,
      addClient,
      updateClient,
      deleteClient,
      addNote,
      getClientById,
      checkDuplicate
    }}>
      {children}
    </ClientContext.Provider>
  );
};

export const useClients = () => {
  const context = useContext(ClientContext);
  if (!context) {
    throw new Error('useClients must be used within ClientProvider');
  }
  return context;
};
