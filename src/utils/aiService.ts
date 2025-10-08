import { Client, CallStatus, ActivityType } from '@/types';

interface AISuggestion {
  title: string;
  description: string;
  action: string;
  priority: 'high' | 'medium' | 'low';
}

interface EmailTemplate {
  subject: string;
  body: string;
  tone: string;
}

export class AIService {
  
  // Generate smart follow-up suggestions based on client status and history
  static getFollowUpSuggestions(client: Client): AISuggestion[] {
    const suggestions: AISuggestion[] = [];
    const daysSinceContact = client.lastContactedDate 
      ? Math.floor((Date.now() - new Date(client.lastContactedDate).getTime()) / (1000 * 60 * 60 * 24))
      : null;

    // AI-powered suggestions based on status
    switch (client.status) {
      case 'interested':
        suggestions.push({
          title: '🎯 Send Proposal',
          description: 'Client showed interest. Time to send a detailed proposal.',
          action: 'Create and send proposal document',
          priority: 'high'
        });
        if (!client.nextFollowUp) {
          suggestions.push({
            title: '📅 Schedule Meeting',
            description: 'Set up a call to discuss their needs in detail.',
            action: 'Schedule follow-up meeting within 2-3 days',
            priority: 'high'
          });
        }
        suggestions.push({
          title: '📊 Share Case Study',
          description: 'Build trust by sharing relevant success stories.',
          action: 'Email case study from similar industry',
          priority: 'medium'
        });
        break;

      case 'follow_up':
        if (daysSinceContact && daysSinceContact > 7) {
          suggestions.push({
            title: '⚡ Re-engage Now',
            description: `It's been ${daysSinceContact} days. Time to reconnect!`,
            action: 'Send personalized follow-up message',
            priority: 'high'
          });
        }
        suggestions.push({
          title: '💡 Value-Add Email',
          description: 'Share industry insights to stay top-of-mind.',
          action: 'Send helpful tips or news related to their business',
          priority: 'medium'
          });
        suggestions.push({
          title: '📞 Quick Check-in Call',
          description: 'A brief call can reignite the conversation.',
          action: 'Schedule 15-min catch-up call',
          priority: 'medium'
        });
        break;

      case 'no_answer':
        suggestions.push({
          title: '📱 Try Different Time',
          description: 'Call at a different time of day for better reach.',
          action: 'Schedule call for morning (9-11 AM) or evening (4-6 PM)',
          priority: 'medium'
        });
        suggestions.push({
          title: '✉️ Send Introduction Email',
          description: 'Email might work better than calling.',
          action: 'Send brief intro email with clear value proposition',
          priority: 'high'
        });
        if (client.notes.filter(n => n.type === 'call').length >= 3) {
          suggestions.push({
            title: '🔄 Change Approach',
            description: 'Multiple attempts failed. Try a different channel.',
            action: 'Send WhatsApp message or email instead',
            priority: 'medium'
          });
        }
        break;

      case 'not_interested':
        suggestions.push({
          title: '🗓️ Long-term Nurture',
          description: 'Add to quarterly follow-up list.',
          action: 'Schedule follow-up in 3 months',
          priority: 'low'
        });
        suggestions.push({
          title: '📧 Newsletter Subscribe',
          description: 'Keep them informed about updates.',
          action: 'Add to newsletter mailing list',
          priority: 'low'
        });
        break;
    }

    // Priority-based suggestions
    if (client.priority === 'hot' && daysSinceContact && daysSinceContact > 2) {
      suggestions.unshift({
        title: '🔥 URGENT: Hot Lead Cooling',
        description: 'This hot lead needs immediate attention!',
        action: 'Call or email TODAY',
        priority: 'high'
      });
    }

    // Activity-based suggestions
    const hasRecentEmail = client.notes.some(
      n => n.type === 'email' && 
      new Date(n.date).getTime() > Date.now() - (7 * 24 * 60 * 60 * 1000)
    );
    
    if (!hasRecentEmail && client.email) {
      suggestions.push({
        title: '📬 Email Follow-up',
        description: 'No recent email communication detected.',
        action: 'Send follow-up email to maintain engagement',
        priority: 'medium'
      });
    }

    return suggestions.slice(0, 4); // Return top 4 suggestions
  }

  // Generate AI-powered email templates
  static generateEmailTemplate(client: Client, purpose: 'initial' | 'follow_up' | 'proposal' | 'check_in'): EmailTemplate {
    const templates: Record<string, EmailTemplate> = {
      initial: {
        subject: `Quick Introduction - ${client.businessName || 'Opportunity'}`,
        body: `Hi ${client.name.split(' ')[0]},\n\nI hope this email finds you well!\n\nI came across ${client.businessName || 'your business'} and was impressed by what you're doing. I'd love to explore how we might be able to help you ${this.getIndustryBenefit(client.tags)}.\n\nWould you be open to a brief 15-minute call this week to discuss potential opportunities?\n\nLooking forward to connecting!\n\nBest regards`,
        tone: 'Professional & Friendly'
      },
      follow_up: {
        subject: `Following Up - ${client.businessName || 'Our Conversation'}`,
        body: `Hi ${client.name.split(' ')[0]},\n\nI wanted to follow up on our previous conversation about ${client.businessName || 'your needs'}.\n\nI've been thinking about how we can specifically help you ${this.getIndustryBenefit(client.tags)}. I'd love to share some ideas that might be valuable for your business.\n\nAre you available for a quick call this week?\n\nBest regards`,
        tone: 'Persistent but Respectful'
      },
      proposal: {
        subject: `Proposal for ${client.businessName || client.name}`,
        body: `Hi ${client.name.split(' ')[0]},\n\nThank you for your interest! I'm excited to share how we can help ${client.businessName || 'you'} achieve your goals.\n\nBased on our conversation, I've prepared a customized proposal that addresses your specific needs in ${client.tags[0] || 'your industry'}.\n\nKey highlights:\n• [Benefit 1]\n• [Benefit 2]\n• [Benefit 3]\n\nCan we schedule a call to walk through this together?\n\nBest regards`,
        tone: 'Professional & Value-focused'
      },
      check_in: {
        subject: `Checking In - ${client.name}`,
        body: `Hi ${client.name.split(' ')[0]},\n\nI hope all is going well with ${client.businessName || 'your business'}!\n\nI wanted to reach out and see if there's anything new you're working on where we might be able to help.\n\nNo pressure - just wanted to stay connected and see how things are going.\n\nFeel free to reach out anytime!\n\nBest regards`,
        tone: 'Casual & Friendly'
      }
    };

    return templates[purpose];
  }

  // Calculate AI-powered lead score
  static calculateLeadScore(client: Client): { score: number; factors: string[] } {
    let score = 50; // Base score
    const factors: string[] = [];

    // Status scoring
    if (client.status === 'interested') {
      score += 30;
      factors.push('+30: Client is interested');
    } else if (client.status === 'follow_up') {
      score += 15;
      factors.push('+15: Follow-up scheduled');
    } else if (client.status === 'not_interested') {
      score -= 20;
      factors.push('-20: Not interested currently');
    }

    // Priority scoring
    if (client.priority === 'hot') {
      score += 20;
      factors.push('+20: Hot priority');
    } else if (client.priority === 'warm') {
      score += 10;
      factors.push('+10: Warm priority');
    }

    // Engagement scoring
    const activityCount = client.notes.length;
    if (activityCount > 5) {
      score += 15;
      factors.push('+15: High engagement (5+ interactions)');
    } else if (activityCount > 2) {
      score += 10;
      factors.push('+10: Good engagement (2+ interactions)');
    }

    // Recency scoring
    if (client.lastContactedDate) {
      const daysSince = Math.floor((Date.now() - new Date(client.lastContactedDate).getTime()) / (1000 * 60 * 60 * 24));
      if (daysSince <= 3) {
        score += 15;
        factors.push('+15: Recent contact (within 3 days)');
      } else if (daysSince > 30) {
        score -= 15;
        factors.push('-15: Stale contact (30+ days)');
      }
    }

    // Contact info completeness
    if (client.email && client.businessName) {
      score += 10;
      factors.push('+10: Complete contact information');
    }

    return { score: Math.max(0, Math.min(100, score)), factors };
  }

  // Suggest next best action
  static suggestNextAction(client: Client): ActivityType {
    const daysSinceContact = client.lastContactedDate 
      ? Math.floor((Date.now() - new Date(client.lastContactedDate).getTime()) / (1000 * 60 * 60 * 24))
      : 999;

    const recentCalls = client.notes.filter(n => n.type === 'call').length;
    const recentEmails = client.notes.filter(n => n.type === 'email').length;

    // Decision tree for best action
    if (client.status === 'interested' && !client.nextFollowUp) {
      return 'meeting';
    }

    if (client.priority === 'hot' && daysSinceContact > 2) {
      return 'call';
    }

    if (recentCalls >= 3 && recentEmails === 0 && client.email) {
      return 'email';
    }

    if (client.status === 'follow_up') {
      return 'follow_up';
    }

    if (daysSinceContact > 7) {
      return 'email';
    }

    return 'call';
  }

  private static getIndustryBenefit(tags: string[]): string {
    const benefitMap: Record<string, string> = {
      'restaurant': 'increase customer flow and optimize operations',
      'travel': 'boost bookings and enhance customer experience',
      'salon': 'attract more clients and streamline appointments',
      'ecommerce': 'drive sales and improve online presence',
      'retail': 'increase foot traffic and customer engagement',
    };

    const tag = tags[0]?.toLowerCase() || '';
    return benefitMap[tag] || 'grow your business and reach your goals';
  }
}
