import { Client } from '@/types';
import { formatDateShort } from './statusHelpers';

export const exportClientsToCSV = (clients: Client[]) => {
  // Define CSV headers
  const headers = [
    'Name',
    'Business Name',
    'Phone',
    'Email',
    'Place',
    'Status',
    'Priority',
    'Source',
    'Created Date',
    'Last Contacted',
    'Next Follow Up',
    'Tags',
    'Notes Count'
  ];

  // Convert clients to CSV rows
  const rows = clients.map(client => [
    client.name || '',
    client.businessName || '',
    client.phone || '',
    client.email || '',
    client.place || '',
    client.status || '',
    client.priority || '',
    client.source || '',
    client.createdDate ? formatDateShort(client.createdDate) : '',
    client.lastContactedDate ? formatDateShort(client.lastContactedDate) : '',
    client.nextFollowUp ? formatDateShort(client.nextFollowUp) : '',
    client.tags?.join('; ') || '',
    client.notes?.length.toString() || '0'
  ]);

  // Combine headers and rows
  const csvContent = [
    headers.join(','),
    ...rows.map(row => 
      row.map(cell => `"${cell.toString().replace(/"/g, '""')}"`).join(',')
    )
  ].join('\n');

  // Create blob and download
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', `clients_export_${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
