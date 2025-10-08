import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Client } from '@/types';
import { formatDate } from './statusHelpers';

export const exportClientsToPDF = (clients: Client[]) => {
  const doc = new jsPDF();
  
  // Add title
  doc.setFontSize(20);
  doc.text('Client Database Report', 14, 20);
  
  // Add generation date
  doc.setFontSize(10);
  doc.text(`Generated on: ${formatDate(new Date().toISOString())}`, 14, 28);
  doc.text(`Total Clients: ${clients.length}`, 14, 34);
  
  // Prepare table data
  const tableData = clients.map(client => [
    client.businessName || '-',
    client.name,
    client.place || '-',
    client.phone,
    client.email || '-',
    client.source.replace('_', ' '),
    client.status.replace('_', ' '),
    client.priority,
    client.nextFollowUp ? formatDate(client.nextFollowUp) : '-',
    client.tags.join(', ') || '-',
    client.notes.length.toString()
  ]);
  
  // Create table
  autoTable(doc, {
    startY: 40,
    head: [['Business', 'Name', 'Place', 'Phone', 'Email', 'Source', 'Status', 'Priority', 'Next Follow-up', 'Tags', 'Notes']],
    body: tableData,
    styles: { fontSize: 8, cellPadding: 2 },
    headStyles: { fillColor: [79, 70, 229], textColor: 255 },
    alternateRowStyles: { fillColor: [245, 247, 250] },
    columnStyles: {
      0: { cellWidth: 18 },
      1: { cellWidth: 20 },
      2: { cellWidth: 18 },
      3: { cellWidth: 18 },
      4: { cellWidth: 22 },
      5: { cellWidth: 15 },
      6: { cellWidth: 15 },
      7: { cellWidth: 12 },
      8: { cellWidth: 18 },
      9: { cellWidth: 18 },
      10: { cellWidth: 8 }
    }
  });
  
  // Add client details on separate pages
  let currentY = (doc as any).lastAutoTable.finalY + 15;
  
  doc.addPage();
  doc.setFontSize(16);
  doc.text('Detailed Client Information', 14, 20);
  currentY = 30;
  
  clients.forEach((client, index) => {
    // Check if we need a new page
    if (currentY > 250) {
      doc.addPage();
      currentY = 20;
    }
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text(`${index + 1}. ${client.businessName || client.name}`, 14, currentY);
    currentY += 7;
    
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    
    const details = [
      `Business: ${client.businessName || 'N/A'}`,
      `Name: ${client.name}`,
      `Place: ${client.place || 'N/A'}`,
      `Phone: ${client.phone}`,
      `Email: ${client.email || 'N/A'}`,
      `Source: ${client.source.replace('_', ' ')}`,
      `Status: ${client.status.replace('_', ' ')}`,
      `Priority: ${client.priority}`,
      `Created: ${formatDate(client.createdDate)}`,
      `Last Contact: ${client.lastContactedDate ? formatDate(client.lastContactedDate) : 'Never'}`,
      `Next Follow-up: ${client.nextFollowUp ? formatDate(client.nextFollowUp) : 'Not scheduled'}`,
      `Tags: ${client.tags.join(', ') || 'None'}`
    ];
    
    details.forEach(detail => {
      doc.text(detail, 20, currentY);
      currentY += 5;
    });
    
    // Add notes
    if (client.notes.length > 0) {
      doc.text(`Notes (${client.notes.length}):`, 20, currentY);
      currentY += 5;
      
      client.notes.slice(0, 3).forEach(note => {
        const noteText = `- ${formatDate(note.date)}: ${note.note.substring(0, 80)}${note.note.length > 80 ? '...' : ''}`;
        const splitNote = doc.splitTextToSize(noteText, 170);
        doc.text(splitNote, 25, currentY);
        currentY += splitNote.length * 5;
      });
      
      if (client.notes.length > 3) {
        doc.text(`... and ${client.notes.length - 3} more notes`, 25, currentY);
        currentY += 5;
      }
    }
    
    currentY += 5;
  });
  
  // Save the PDF
  doc.save(`clients-report-${new Date().toISOString().split('T')[0]}.pdf`);
};
