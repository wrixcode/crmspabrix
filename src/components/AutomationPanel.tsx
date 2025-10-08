import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Zap, CheckCircle, Clock, AlertTriangle } from 'lucide-react';
import { Client } from '@/types';
import { AutomationService } from '@/utils/automationService';

interface AutomationPanelProps {
  client: Client;
  onAutoSchedule?: (date: string) => void;
}

export const AutomationPanel = ({ client, onAutoSchedule }: AutomationPanelProps) => {
  const autoTasks = AutomationService.generateAutoTasks(client);
  const prioritySuggestion = AutomationService.suggestPriorityChange(client);
  const suggestedFollowUp = AutomationService.getAutoFollowUpDate(client.status, client.priority);
  const triggeredRules = AutomationService.checkTriggeredRules(client);

  return (
    <div className="space-y-4">
      {/* Auto Tasks */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-amber-500" />
            <CardTitle className="text-lg">Automated Tasks</CardTitle>
            {autoTasks.length > 0 && (
              <Badge variant="secondary">{autoTasks.length}</Badge>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {autoTasks.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              No automated tasks pending
            </p>
          ) : (
            <div className="space-y-3">
              {autoTasks.map((task, idx) => (
                <div key={idx} className="p-3 border rounded-lg space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <p className="font-medium text-sm">{task.task}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Clock className="h-3 w-3 text-muted-foreground" />
                        <p className="text-xs text-muted-foreground">Due: {task.dueDate}</p>
                      </div>
                    </div>
                    <Badge variant={task.priority === 'hot' ? 'destructive' : 'secondary'}>
                      {task.priority}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Triggered Automation Rules */}
      {triggeredRules.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-orange-500" />
              <CardTitle className="text-lg">Active Automations</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {triggeredRules.map((rule) => (
              <div key={rule.id} className="p-3 bg-orange-500/5 border border-orange-500/20 rounded-lg">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <p className="font-medium text-sm">{rule.name}</p>
                  <CheckCircle className="h-4 w-4 text-green-600" />
                </div>
                <p className="text-xs text-muted-foreground mb-1">
                  <strong>Trigger:</strong> {rule.trigger}
                </p>
                <p className="text-xs text-primary font-medium">
                  → {rule.action}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Auto Follow-up Scheduling */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-blue-500" />
            <CardTitle className="text-lg">Smart Follow-up</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Based on client status and priority, we recommend:
          </p>
          <div className="p-3 bg-blue-500/5 border border-blue-500/20 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <p className="font-medium">Next Follow-up Date</p>
              <Badge variant="outline" className="bg-blue-500/10 text-blue-600">
                AI Suggested
              </Badge>
            </div>
            <p className="text-lg font-bold text-blue-600 mb-3">
              {suggestedFollowUp || 'Not applicable'}
            </p>
            {suggestedFollowUp && onAutoSchedule && (
              <Button 
                size="sm" 
                variant="outline" 
                className="w-full"
                onClick={() => onAutoSchedule(suggestedFollowUp)}
              >
                Schedule Automatically
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Priority Suggestion */}
      {prioritySuggestion && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-yellow-500" />
              <CardTitle className="text-lg">Priority Change Suggested</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="p-3 bg-yellow-500/5 border border-yellow-500/20 rounded-lg space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Current Priority:</span>
                <Badge>{client.priority.toUpperCase()}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Suggested Priority:</span>
                <Badge variant="outline" className="bg-yellow-500/10 text-yellow-600">
                  {prioritySuggestion.newPriority.toUpperCase()}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground pt-2">
                {prioritySuggestion.reason}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Automation Rules List */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Workflow Rules</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {AutomationService.RULES.map((rule) => (
            <div key={rule.id} className="flex items-start justify-between p-2 rounded hover:bg-accent">
              <div className="flex-1">
                <p className="text-sm font-medium">{rule.name}</p>
                <p className="text-xs text-muted-foreground">{rule.trigger}</p>
              </div>
              <Switch checked={rule.isActive} disabled />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};
