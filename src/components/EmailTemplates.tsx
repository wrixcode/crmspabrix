import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Mail, Copy, Send, Sparkles, RefreshCw } from 'lucide-react';
import { Client } from '@/types';
import { AIService } from '@/utils/aiService';
import { useToast } from '@/hooks/use-toast';
import { useAIInsights } from '@/hooks/useAIInsights';

interface EmailTemplatesProps {
  client: Client;
}

export const EmailTemplates = ({ client }: EmailTemplatesProps) => {
  const { toast } = useToast();
  const { loading, getAIEmailTemplate } = useAIInsights();
  const [selectedTemplate, setSelectedTemplate] = useState<'initial' | 'follow_up' | 'proposal' | 'check_in'>('follow_up');
  const [useAI, setUseAI] = useState(false);
  
  const defaultTemplate = AIService.generateEmailTemplate(client, selectedTemplate);
  const [subject, setSubject] = useState(defaultTemplate.subject);
  const [body, setBody] = useState(defaultTemplate.body);
  const [tone, setTone] = useState(defaultTemplate.tone);

  const handleTemplateChange = (value: 'initial' | 'follow_up' | 'proposal' | 'check_in') => {
    setSelectedTemplate(value);
    const newTemplate = AIService.generateEmailTemplate(client, value);
    setSubject(newTemplate.subject);
    setBody(newTemplate.body);
    setTone(newTemplate.tone);
    setUseAI(false);
  };

  const generateAIEmail = async () => {
    const aiTemplate = await getAIEmailTemplate(client, selectedTemplate);
    if (aiTemplate) {
      setSubject(aiTemplate.subject || subject);
      setBody(aiTemplate.body || body);
      setTone(aiTemplate.tone || tone);
      setUseAI(true);
      toast({
        title: 'AI Email Generated!',
        description: 'Your personalized email is ready'
      });
    }
  };

  const handleCopyToClipboard = () => {
    const fullEmail = `Subject: ${subject}\n\n${body}`;
    navigator.clipboard.writeText(fullEmail);
    toast({
      title: 'Copied to clipboard!',
      description: 'Email template copied successfully'
    });
  };

  const handleSendEmail = () => {
    const mailtoLink = `mailto:${client.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailtoLink;
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Mail className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg">AI Email Templates</CardTitle>
          </div>
          <Badge variant="outline" className={useAI ? "bg-purple-500/10 text-purple-600 border-purple-500/20" : "bg-secondary"}>
            <Sparkles className="h-3 w-3 mr-1" />
            {useAI ? 'AI Generated' : 'Template'}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>Template Type</Label>
          <Select value={selectedTemplate} onValueChange={handleTemplateChange}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="initial">Initial Contact</SelectItem>
              <SelectItem value="follow_up">Follow-up</SelectItem>
              <SelectItem value="proposal">Proposal</SelectItem>
              <SelectItem value="check_in">Check-in</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">Tone: {tone}</p>
        </div>

        <Button
          onClick={generateAIEmail}
          disabled={loading}
          variant="outline"
          className="w-full"
        >
          {loading ? (
            <>
              <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4 mr-2" />
              Generate AI Email
            </>
          )}
        </Button>

        <div className="space-y-2">
          <Label>Subject Line</Label>
          <Textarea
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            rows={1}
            className="resize-none"
          />
        </div>

        <div className="space-y-2">
          <Label>Email Body</Label>
          <Textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={10}
            className="font-mono text-sm"
          />
        </div>

        <div className="flex gap-2">
          <Button
            onClick={handleCopyToClipboard}
            variant="outline"
            className="flex-1"
          >
            <Copy className="h-4 w-4 mr-2" />
            Copy
          </Button>
          <Button
            onClick={handleSendEmail}
            className="flex-1"
            disabled={!client.email}
          >
            <Send className="h-4 w-4 mr-2" />
            Send Email
          </Button>
        </div>

        {!client.email && (
          <p className="text-xs text-destructive text-center">
            No email address on file for this client
          </p>
        )}
      </CardContent>
    </Card>
  );
};
