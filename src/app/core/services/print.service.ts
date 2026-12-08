import { Injectable } from '@angular/core';

export interface TicketPrintData {
  ticketCode: string;
  eventTitle: string;
  eventDate: string;
  eventLocation: string;
  customerName: string;
  seatNumber?: string;
  qrCodeUrl: string;
  price: number;
}

@Injectable({
  providedIn: 'root'
})
export class PrintService {

  /**
   * Imprimer un ticket
   */
  printTicket(ticket: TicketPrintData): void {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Veuillez autoriser les popups pour imprimer');
      return;
    }

    const html = this.generateTicketHTML(ticket);
    printWindow.document.write(html);
    printWindow.document.close();
    
    printWindow.onload = () => {
      printWindow.print();
      printWindow.onafterprint = () => printWindow.close();
    };
  }

  /**
   * Imprimer plusieurs tickets
   */
  printMultipleTickets(tickets: TicketPrintData[]): void {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Veuillez autoriser les popups pour imprimer');
      return;
    }

    const html = this.generateMultipleTicketsHTML(tickets);
    printWindow.document.write(html);
    printWindow.document.close();
    
    printWindow.onload = () => {
      printWindow.print();
      printWindow.onafterprint = () => printWindow.close();
    };
  }

  /**
   * Générer HTML pour un ticket
   */
  private generateTicketHTML(ticket: TicketPrintData): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Ticket - ${ticket.eventTitle}</title>
        <style>
          @page {
            size: A5 landscape;
            margin: 0;
          }
          body {
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 20px;
            background: white;
          }
          .ticket {
            border: 2px solid #333;
            border-radius: 10px;
            padding: 20px;
            max-width: 800px;
            margin: 0 auto;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
          }
          .ticket-header {
            text-align: center;
            margin-bottom: 20px;
            border-bottom: 2px dashed white;
            padding-bottom: 15px;
          }
          .ticket-header h1 {
            margin: 0 0 10px 0;
            font-size: 28px;
          }
          .ticket-body {
            display: flex;
            justify-content: space-between;
            align-items: center;
          }
          .ticket-info {
            flex: 1;
          }
          .ticket-info p {
            margin: 8px 0;
            font-size: 16px;
          }
          .ticket-info strong {
            display: inline-block;
            width: 120px;
          }
          .ticket-qr {
            text-align: center;
            padding: 15px;
            background: white;
            border-radius: 10px;
          }
          .ticket-qr img {
            width: 150px;
            height: 150px;
          }
          .ticket-code {
            text-align: center;
            margin-top: 15px;
            padding-top: 15px;
            border-top: 2px dashed white;
            font-size: 18px;
            font-weight: bold;
            letter-spacing: 2px;
          }
          @media print {
            body {
              print-color-adjust: exact;
              -webkit-print-color-adjust: exact;
            }
          }
        </style>
      </head>
      <body>
        <div class="ticket">
          <div class="ticket-header">
            <h1>🎟️ TICKETFLOW</h1>
            <h2>${ticket.eventTitle}</h2>
          </div>
          <div class="ticket-body">
            <div class="ticket-info">
              <p><strong>Date:</strong> ${ticket.eventDate}</p>
              <p><strong>Lieu:</strong> ${ticket.eventLocation}</p>
              <p><strong>Nom:</strong> ${ticket.customerName}</p>
              ${ticket.seatNumber ? `<p><strong>Place:</strong> ${ticket.seatNumber}</p>` : ''}
              <p><strong>Prix:</strong> ${ticket.price} MAD</p>
            </div>
            <div class="ticket-qr">
              <img src="${ticket.qrCodeUrl}" alt="QR Code">
              <p style="color: #333; margin-top: 10px; font-size: 12px;">Scannez ce code</p>
            </div>
          </div>
          <div class="ticket-code">
            CODE: ${ticket.ticketCode}
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Générer HTML pour plusieurs tickets
   */
  private generateMultipleTicketsHTML(tickets: TicketPrintData[]): string {
    const ticketsHTML = tickets.map(ticket => this.generateTicketHTML(ticket)).join('<div style="page-break-after: always;"></div>');
    return ticketsHTML;
  }

  /**
   * Télécharger ticket en PDF (simulation - nécessite une bibliothèque comme jsPDF)
   */
  downloadTicketPDF(ticket: TicketPrintData): void {
    // Pour l'instant, on imprime simplement
    // Dans une vraie app, utiliser jsPDF ou html2pdf
    this.printTicket(ticket);
  }
}
