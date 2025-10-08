import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Sparkles, TrendingUp, AlertCircle, CheckCircle, RefreshCw } from 'lucide-react';
import { Client } from '@/types';
import { AIService } from '@/utils/aiService';
import { useAIInsights } from '@/hooks/useAIInsights';
import { Skeleton } from '@/components/ui/skeleton';

interface AIInsightsProps {
  client: Client;
  onApplySuggestion?: (action: string) => void;
}

export const AIInsights = ({ client, onApplySuggestion }: AIInsightsProps) => {
  const { loading, getAILeadScore, getAISuggestions, getAINextAction } = useAIInsights();
  const [useRealAI, setUseRealAI] = useState(false);
  
  // Fallback to rule-based
  const fallbackSuggestions = AIService.getFollowUpSuggestions(client);
  const fallbackLeadScore = AIService.calculateLeadScore(client);
  const fallbackNextAction = AIService.suggestNextAction(client);
  
  // AI-powered state
  const [aiSuggestions, setAiSuggestions] = useState<any[]>(fallbackSuggestions);
  const [aiLeadScore, setAiLeadScore] = useState(fallbackLeadScore);
  const [aiNextAction, setAiNextAction] = useState(fallbackNextAction);

  const suggestions = useRealAI ? aiSuggestions : fallbackSuggestions;
  const leadScore = useRealAI ? aiLeadScore : fallbackLeadScore;
  const nextAction = useRealAI ? aiNextAction : fallbackNextAction;

  const loadAIInsights = async () => {
    setUseRealAI(true);
    
    const [scoreData, suggestionsData, actionData] = await Promise.all([
      getAILeadScore(client),
      getAISuggestions(client),
      getAINextAction(client)
    ]);

    if (scoreData) setAiLeadScore(scoreData);
    if (suggestionsData) setAiSuggestions(Array.isArray(suggestionsData) ? suggestionsData : []);
    if (actionData) setAiNextAction(actionData.response || actionData);
  };

  const getPriorityColor = (priority: 'high' | 'medium' | 'low') => {
    switch (priority) {
      case 'high': return 'bg-red-500/10 text-red-600 border-red-500/20';
      case 'medium': return 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20';
      case 'low': return 'bg-blue-500/10 text-blue-600 border-blue-500/20';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="space-y-4">
      {/* AI Toggle */}
      <Card className="bg-gradient-to-r from-purple-500/10 to-blue-500/10">
        <CardContent className="py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-purple-600" />
              <div>
                <p className="font-semibold">AI-Powered Insights</p>
                <p className="text-xs text-muted-foreground">
                  {useRealAI ? 'Using Lovable AI' : 'Using rule-based system'}
                </p>
              </div>
            </div>
            <Button
              onClick={loadAIInsights}
              disabled={loading}
              variant={useRealAI ? "outline" : "default"}
              size="sm"
            >
              {loading ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Loading...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 mr-2" />
                  {useRealAI ? 'Refresh AI' : 'Enable AI'}
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Lead Score */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              <CardTitle className="text-lg">AI Lead Score</CardTitle>
            </div>
            <div className={`text-3xl font-bold ${getScoreColor(leadScore.score)}`}>
              {leadScore.score}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="w-full bg-secondary rounded-full h-2">
              <div 
                className={`h-2 rounded-full transition-all ${
                  leadScore.score >= 80 ? 'bg-green-500' : 
                  leadScore.score >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                }`}
                style={{ width: `${leadScore.score}%` }}
              />
            </div>
            <div className="text-sm text-muted-foreground space-y-1 mt-3">
              {leadScore.factors.map((factor, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 mt-0.5 text-green-600" />
                  <span>{factor}</span>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* AI Suggestions */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg">AI Suggestions</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {loading ? (
            <>
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
            </>
          ) : suggestions.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              All caught up! No suggestions at the moment.
            </p>
          ) : (
            suggestions.map((suggestion, idx) => (
              <div 
                key={idx}
                className="p-4 border rounded-lg space-y-2 hover:bg-accent/50 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-semibold text-sm">{suggestion.title}</h4>
                      <Badge 
                        variant="outline" 
                        className={getPriorityColor(suggestion.priority)}
                      >
                        {suggestion.priority}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">
                      {suggestion.description}
                    </p>
                    <p className="text-xs text-primary font-medium">
                      → {suggestion.action}
                    </p>
                  </div>
                </div>
                {onApplySuggestion && (
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="w-full"
                    onClick={() => onApplySuggestion(suggestion.action)}
                  >
                    Apply Suggestion
                  </Button>
                )}
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* Next Best Action */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg">Recommended Next Action</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-3 p-3 bg-primary/5 rounded-lg border border-primary/20">
            <div className="text-2xl">
              {nextAction === 'call' && '📞'}
              {nextAction === 'email' && '📧'}
              {nextAction === 'meeting' && '🤝'}
              {nextAction === 'follow_up' && '📅'}
              {nextAction === 'note' && '📝'}
            </div>
            <div>
              <p className="font-semibold capitalize">{nextAction.replace('_', ' ')}</p>
              <p className="text-sm text-muted-foreground">
                Based on client history and engagement
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
