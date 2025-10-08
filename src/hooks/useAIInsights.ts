import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Client } from '@/types';
import { toast } from 'sonner';

export const useAIInsights = () => {
  const [loading, setLoading] = useState(false);

  const getAILeadScore = async (client: Client) => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('ai-insights', {
        body: { client, type: 'lead-score' }
      });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error getting AI lead score:', error);
      toast.error('Failed to get AI lead score');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const getAISuggestions = async (client: Client) => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('ai-insights', {
        body: { client, type: 'suggestions' }
      });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error getting AI suggestions:', error);
      toast.error('Failed to get AI suggestions');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const getAIEmailTemplate = async (client: Client, purpose: string) => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('ai-insights', {
        body: { client, type: 'email-template', purpose }
      });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error getting AI email template:', error);
      toast.error('Failed to generate email template');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const getAINextAction = async (client: Client) => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('ai-insights', {
        body: { client, type: 'next-action' }
      });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error getting AI next action:', error);
      toast.error('Failed to get AI recommendation');
      return null;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    getAILeadScore,
    getAISuggestions,
    getAIEmailTemplate,
    getAINextAction,
  };
};
