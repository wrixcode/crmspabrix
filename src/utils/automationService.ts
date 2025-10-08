import { Client, CallStatus, Priority } from '@/types';

interface AutomationRule {
  id: string;
  name: string;
  trigger: string;
  action: string;
  isActive: boolean;
}

interface TaskReminder {
  clientId: string;
  task: string;
  dueDate: string;
  priority: Priority;
}

export class AutomationService {
  
  // Workflow automation rules
  static readonly RULES: AutomationRule[] = [
    {
      id: 'rule_1',
      name: 'Hot Lead Follow-up',
      trigger: 'Client marked as "Hot" priority',
      action: 'Schedule follow-up within 24 hours',
      isActive: true
    },
    {
      id: 'rule_2',
      name: 'Interested to Proposal',
      trigger: 'Client status changed to "Interested"',
      action: 'Create task: Send proposal within 48 hours',
      isActive: true
    },
    {
      id: 'rule_3',
      name: 'No Answer Auto-Follow',
      trigger: 'Status "No Answer" for 3+ days',
      action: 'Send automated follow-up email',
      isActive: true
    },
    {
      id: 'rule_4',
      name: 'Stale Lead Re-engagement',
      trigger: 'No contact for 30+ days and status "Follow Up"',
      action: 'Send re-engagement email and create reminder',
      isActive: true
    },
    {
      id: 'rule_5',
      name: 'Multiple Attempts Escalation',
      trigger: '5+ call attempts with no answer',
      action: 'Change priority to "Warm" and suggest email approach',
      isActive: true
    }
  ];

  // Auto-schedule follow-ups based on status
  static getAutoFollowUpDate(status: CallStatus, priority: Priority): string {
    const now = new Date();
    let daysToAdd = 7; // Default

    switch (status) {
      case 'interested':
        daysToAdd = priority === 'hot' ? 1 : priority === 'warm' ? 2 : 3;
        break;
      case 'follow_up':
        daysToAdd = priority === 'hot' ? 2 : priority === 'warm' ? 5 : 7;
        break;
      case 'no_answer':
        daysToAdd = priority === 'hot' ? 1 : 3;
        break;
      case 'not_interested':
        daysToAdd = 90; // Quarterly follow-up
        break;
      case 'wrong_number':
        return ''; // No follow-up needed
    }

    now.setDate(now.getDate() + daysToAdd);
    return now.toISOString().split('T')[0];
  }

  // Auto-generate tasks based on client status and history
  static generateAutoTasks(client: Client): TaskReminder[] {
    const tasks: TaskReminder[] = [];
    const now = new Date();
    const daysSinceContact = client.lastContactedDate 
      ? Math.floor((Date.now() - new Date(client.lastContactedDate).getTime()) / (1000 * 60 * 60 * 24))
      : null;

    // Rule: Interested clients need proposals
    if (client.status === 'interested') {
      const dueDate = new Date(now);
      dueDate.setDate(dueDate.getDate() + 2);
      tasks.push({
        clientId: client.id,
        task: `📋 Send proposal to ${client.name}`,
        dueDate: dueDate.toISOString().split('T')[0],
        priority: client.priority
      });
    }

    // Rule: Hot leads need immediate attention
    if (client.priority === 'hot' && daysSinceContact && daysSinceContact > 2) {
      tasks.push({
        clientId: client.id,
        task: `🔥 URGENT: Contact ${client.name} (hot lead)`,
        dueDate: now.toISOString().split('T')[0],
        priority: 'hot'
      });
    }

    // Rule: Multiple no-answer attempts
    const noAnswerCount = client.notes.filter(n => n.status === 'no_answer').length;
    if (noAnswerCount >= 3 && client.email) {
      const dueDate = new Date(now);
      dueDate.setDate(dueDate.getDate() + 1);
      tasks.push({
        clientId: client.id,
        task: `📧 Send email to ${client.name} (multiple call attempts failed)`,
        dueDate: dueDate.toISOString().split('T')[0],
        priority: 'warm'
      });
    }

    // Rule: Stale follow-ups
    if (client.status === 'follow_up' && daysSinceContact && daysSinceContact > 30) {
      tasks.push({
        clientId: client.id,
        task: `🔄 Re-engage with ${client.name} (inactive for 30+ days)`,
        dueDate: now.toISOString().split('T')[0],
        priority: 'warm'
      });
    }

    return tasks;
  }

  // Auto-suggest priority changes based on behavior
  static suggestPriorityChange(client: Client): { newPriority: Priority; reason: string } | null {
    const daysSinceContact = client.lastContactedDate 
      ? Math.floor((Date.now() - new Date(client.lastContactedDate).getTime()) / (1000 * 60 * 60 * 24))
      : null;

    // Upgrade to hot if interested
    if (client.status === 'interested' && client.priority !== 'hot') {
      return {
        newPriority: 'hot',
        reason: 'Client showed interest - upgrading priority'
      };
    }

    // Downgrade hot if no contact for too long
    if (client.priority === 'hot' && daysSinceContact && daysSinceContact > 7) {
      return {
        newPriority: 'warm',
        reason: 'Hot lead cooling - no contact for 7+ days'
      };
    }

    // Downgrade if not interested
    if (client.status === 'not_interested' && client.priority === 'hot') {
      return {
        newPriority: 'cold',
        reason: 'Client not interested - adjusting priority'
      };
    }

    return null;
  }

  // Generate automated reminder messages
  static generateReminderMessage(client: Client, type: 'email' | 'whatsapp'): string {
    const firstName = client.name.split(' ')[0];
    
    if (type === 'whatsapp') {
      switch (client.status) {
        case 'interested':
          return `Hi ${firstName}! 👋 Following up on our conversation. Would love to discuss the next steps with ${client.businessName || 'you'}. When would be a good time to connect?`;
        case 'follow_up':
          return `Hi ${firstName}! Hope you're doing well. Just wanted to check in and see if you had any questions about our previous discussion. Let me know if I can help! 😊`;
        case 'no_answer':
          return `Hi ${firstName}! I tried calling earlier but couldn't reach you. Would it be easier to connect via WhatsApp? Let me know a good time to chat! 📞`;
        default:
          return `Hi ${firstName}! Just checking in to see how things are going with ${client.businessName || 'your business'}. Let me know if you need anything! 👍`;
      }
    } else {
      // Email subject lines
      const subjects = {
        interested: `Next Steps for ${client.businessName || 'Our Discussion'}`,
        follow_up: `Quick Check-in - ${client.name}`,
        no_answer: `Tried Reaching You - ${client.businessName || client.name}`,
        not_interested: `Staying Connected - ${client.businessName || client.name}`,
        wrong_number: '',
      };
      
      return subjects[client.status] || `Following Up - ${client.name}`;
    }
  }

  // Check which automation rules should trigger
  static checkTriggeredRules(client: Client, previousClient?: Client): AutomationRule[] {
    const triggeredRules: AutomationRule[] = [];

    // Rule 1: Hot Lead Follow-up
    if (client.priority === 'hot' && previousClient?.priority !== 'hot') {
      triggeredRules.push(this.RULES[0]);
    }

    // Rule 2: Interested to Proposal
    if (client.status === 'interested' && previousClient?.status !== 'interested') {
      triggeredRules.push(this.RULES[1]);
    }

    // Rule 3: No Answer Auto-Follow
    const daysSinceContact = client.lastContactedDate 
      ? Math.floor((Date.now() - new Date(client.lastContactedDate).getTime()) / (1000 * 60 * 60 * 24))
      : 0;
    if (client.status === 'no_answer' && daysSinceContact >= 3) {
      triggeredRules.push(this.RULES[2]);
    }

    // Rule 4: Stale Lead Re-engagement
    if (client.status === 'follow_up' && daysSinceContact >= 30) {
      triggeredRules.push(this.RULES[3]);
    }

    // Rule 5: Multiple Attempts Escalation
    const noAnswerCount = client.notes.filter(n => n.status === 'no_answer').length;
    if (noAnswerCount >= 5) {
      triggeredRules.push(this.RULES[4]);
    }

    return triggeredRules.filter(r => r.isActive);
  }

  // Get automation insights for dashboard
  static getAutomationInsights(clients: Client[]): {
    tasksGenerated: number;
    rulesTriggered: number;
    followUpsScheduled: number;
    priorityChanges: number;
  } {
    let tasksGenerated = 0;
    let rulesTriggered = 0;
    let followUpsScheduled = 0;
    let priorityChanges = 0;

    clients.forEach(client => {
      const tasks = this.generateAutoTasks(client);
      tasksGenerated += tasks.length;

      const rules = this.checkTriggeredRules(client);
      rulesTriggered += rules.length;

      if (client.nextFollowUp) {
        followUpsScheduled++;
      }

      const prioritySuggestion = this.suggestPriorityChange(client);
      if (prioritySuggestion) {
        priorityChanges++;
      }
    });

    return {
      tasksGenerated,
      rulesTriggered,
      followUpsScheduled,
      priorityChanges
    };
  }
}
