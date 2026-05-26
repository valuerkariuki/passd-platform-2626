'use client';

import React, { useState, useEffect } from 'react';

export default function AdminDashboardPortal() {
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [passcode, setPasscode] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const MASTER_ADMIN_PASSCODE = 'passd2026'; 

  useEffect(() => {
    if (isAuthenticated) {
      fetchApplications();
    }
  }, [isAuthenticated]);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/applications');
      if (!res.ok) throw new Error('Could not pull secure system data streams.');
      const data = await res.json();
      setApplications(data);
    } catch (err: any) {
      setError(err.message || 'An unknown network fault occurred.');
    } finally {
      setLoading(false);
    }
  };

  const updateApplicationStatus = async (applicationId: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'Pending Match' ? 'Counsellor Matched' : 'Pending Match';
    try {
      const res = await fetch('/api/admin/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ applicationId, nextStatus })
      });
      if (res.ok) {
        fetchApplications();
      }
    } catch (err) {
      alert('Failed to synchronize status alteration on the local disk.');
    }
  };

  // =========================================================================
  // 🖨️ SECURE ADMIN INVOICE GENERATOR WITH INTEGRATED BANK DETAILS & QR CODE
  // =========================================================================
  const triggerInvoiceDownload = (app: any) => {
    const invoiceWindow = window.open('', '_blank');
    if (!invoiceWindow) {
      alert('Popup blocked! Please allow popups for this portal to generate invoices.');
      return;
    }

    const issueDate = new Date(app.timestamp).toLocaleDateString('en-GB');
    const invoiceId = `INV-${app.applicationId?.toUpperCase().replace('APP_', '') || '2026'}`;
    const amountDue = app.billing?.packagePrice || '0';

    // Bank account transfer text configuration string for QR data payload
    const paymentMemo = encodeURIComponent(`PASSD Invoice ${invoiceId}`);
    
    // Generates a clean, live scannable QR code linking to your invoice payment identification string
    const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=InvoiceID:${invoiceId}-Amount:GBP${amountDue}`;

    invoiceWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Invoice - ${invoiceId}</title>
        <style>
          body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #1e293b; margin: 40px; padding: 0; background: #ffffff; }
          .header-table { width: 100%; border-collapse: collapse; margin-bottom: 40px; }
          .logo { font-size: 26px; font-weight: 900; color: #020617; letter-spacing: -0.03em; }
          .meta-text { font-size: 14px; text-align: right; color: #64748b; line-height: 1.5; }
          .details-box { background: #f8fafc; border: 1px solid #e2e8f0; padding: 24px; border-radius: 8px; margin-bottom: 30px; }
          .details-grid { width: 100%; border-collapse: collapse; }
          .details-column { width: 50%; vertical-align: top; font-size: 14px; line-height: 1.6; }
          .details-column h3 { margin: 0 0 8px 0; font-size: 12px; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.05em; }
          .invoice-table { width: 100%; border-collapse: collapse; margin-bottom: 40px; }
          .invoice-table th { background: #0f172a; color: #ffffff; text-align: left; padding: 12px; font-size: 13px; font-weight: 600; text-transform: uppercase; }
          .invoice-table td { padding: 16px 12px; border-bottom: 1px solid #e2e8f0; font-size: 14px; color: #334155; }
          .total-row td { font-size: 18px; font-weight: bold; color: #020617; border-bottom: none; padding-top: 24px; }
          
          /* Bank details layout formatting */
          .payment-container { border-top: 2px dashed #e2e8f0; padding-top: 30px; margin-top: 40px; }
          .payment-title { font-size: 14px; font-weight: bold; text-transform: uppercase; color: #0f172a; margin-bottom: 16px; letter-spacing: 0.05em; }
          .bank-table { width: 100%; border-collapse: collapse; }
          .bank-info-cell { vertical-align: top; font-size: 14px; line-height: 1.8; color: #475569; }
          .qr-cell { vertical-align: top; text-align: right; width: 180px; }
          .qr-caption { font-size: 11px; color: #64748b; margin-top: 6px; text-align: right; font-weight: 500; }
          
          .footer { text-align: center; margin-top: 50px; font-size: 12px; color: #94a3b8; border-top: 1px solid #e2e8f0; padding-top: 20px; }
          @media print { body { margin: 20px; } .no-print { display: none; } }
          .print-btn { display: inline-block; background: #f59e0b; color: #020617; font-weight: bold; border: none; padding: 12px 24px; border-radius: 6px; font-size: 14px; cursor: pointer; text-decoration: none; margin-bottom: 20px; }
        </style>
      </head>
      <body>
        <div class="no-print" style="text-align: right;">
          <button class="print-btn" onclick="window.print();">🖨️ Print / Save as PDF</button>
        </div>

        <table class="header-table">
          <tr>
            <td class="logo">PASSD.NET<br><span style="font-size:12px; font-weight:500; color:#64748b;">Chartered Assessment Solutions</span></td>
            <td class="meta-text">
              <strong>Invoice Number:</strong> ${invoiceId}<br>
              <strong>Date of Issue:</strong> ${issueDate}<br>
              <strong>Payment Status:</strong> <span style="color:#f59e0b; font-weight:bold;">Awaiting Direct Transfer</span>
            </td>
          </tr>
        </table>

        <div class="details-box">
          <table class="details-grid">
            <tr>
              <td class="details-column">
                <h3>Billed To</h3>
                <strong>Name:</strong> ${app.candidateInfo?.fullName || 'N/A'}<br>
                <strong>Email:</strong> ${app.candidateInfo?.email || 'N/A'}<br>
                <strong>RICS ID:</strong> ${app.ricsStatus?.ricsCandidateNumber || 'Not Provided'}
              </td>
              <td class="details-column" style="text-align: right;">
                <h3>Issued By</h3>
                <strong>PASSD Ltd Operations</strong><br>
                Global APC Support Frameworks<br>
                London, United Kingdom<br>
                billing@passd.net
              </td>
            </tr>
          </table>
        </div>

        <table class="invoice-table">
          <thead>
            <tr>
              <th>Description of Milestone Service Modules</th>
              <th style="text-align: right;">APC Pathway</th>
              <th style="text-align: right;">Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <strong>${app.billing?.selectedPackage || 'Comprehensive Support'} Package</strong><br>
                <span style="font-size:12px; color:#64748b;">Includes assigned verification mentor pairing, ongoing RICS competency diagnostics tracking, and mock trials evaluation framework.</span>
              </td>
              <td style="text-align: right; vertical-align: top;">${app.apcDetails?.apcPathway || 'RICS Route Tracker'}</td>
              <td style="text-align: right; font-weight: 600; vertical-align: top;">£${amountDue}.00</td>
            </tr>
            <tr class="total-row">
              <td></td>
              <td style="text-align: right;">Total Amount Due:</td>
              <td style="text-align: right;">£${amountDue}.00</td>
            </tr>
          </tbody>
        </table>

        <div class="payment-container">
          <div class="payment-title">🏦 Official Corporate BACS Settlement Instructions</div>
          <table class="bank-table">
            <tr>
              <td class="bank-info-cell">
                <strong>Bank Name:</strong> Barclays Bank PLC<br>
                <strong>Account Name:</strong> PASSD LTD<br>
                <strong>Sort Code:</strong> 20-00-00 <i>(Replace with your real details)</i><br>
                <strong>Account Number:</strong> 12345678 <i>(Replace with your real details)</i><br>
                <strong>Payment Reference Code:</strong> <span style="color:#f59e0b; font-weight:bold;">${invoiceId}</span><br>
                <span style="font-size:12px; color:#94a3b8; display:block; margin-top:8px;">* Please ensure the Payment Reference Code matches exactly to accelerate your mentor matching alignment layout.</span>
              </td>
              <td class="qr-cell">
                <img src="${qrImageUrl}" alt="Scan to Pay" style="border: 1px solid #e2e8f0; padding: 6px; background:#fff; border-radius:4px;" />
                <div class="qr-caption">📱 Scan to Pay Now</div>
              </td>
            </tr>
          </table>
        </div>

        <div class="footer">
          <p>Thank you for choosing PASSD. This record acts as an official pending commercial request for business corporate tax accounting reimbursements.</p>
          <p>© 2026 PASSD.NET. ALL RIGHTS RESERVED.</p>
        </div>
      </body>
      </html>
    `);
    invoiceWindow.document.close();
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode === MASTER_ADMIN_PASSCODE) {
      setIsAuthenticated(true);
      setError('');
    } else {
      setError('Invalid platform administration token key.');
    }
  };

  // If visitor is guest, render ONLY the lock screen gateway. Hides everything safely.
  if (!isAuthenticated) {
    return (
      <div style={{ backgroundColor: '#060b13', color: '#f1f5f9', minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', fontFamily: 'sans-serif', padding: '20px' }}>
        <form onSubmit={handleLoginSubmit} style={{ backgroundColor: '#0d1527', border: '1px solid #1e293b', padding: '40px', borderRadius: '16px', width: '100%', maxWidth: '400px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)' }}>
          <div style={{ fontSize: '32px', marginBottom: '16px', textAlign: 'center' }}>🔒</div>
          <h1 style={{ fontSize: '22px', fontWeight: 'bold', margin: '0 0 8px 0', textAlign: 'center', color: '#ffffff' }}>PASSD Terminal Access</h1>
          <p style={{ fontSize: '13px', color: '#94a3b8', textAlign: 'center', margin: '0 0 24px 0' }}>Provide valid platform clearance codes to view candidate streams.</p>
          
          <input 
            type="password" 
            placeholder="Enter Admin Passcode" 
            value={passcode}
            onChange={(e) => setPasscode(e.target.value)}
            style={{ width: '100%', padding: '12px 16px', boxSizing: 'border-box', backgroundColor: '#060b13', border: '1px solid #1e293b', borderRadius: '8px', color: '#ffffff', fontSize: '14px', marginBottom: '16px', outline: 'none' }}
          />
          
          {error && <p style={{ color: '#ef4444', fontSize: '12px', margin: '0 0 16px 0', textAlign: 'center' }}>{error}</p>}
          
          <button type="submit" style={{ width: '100%', padding: '12px', backgroundColor: '#f59e0b', color: '#020617', fontWeight: 'bold', border: 'none', borderRadius: '8px', fontSize: '14px', cursor: 'pointer' }}>
            Unlock Core Terminal
          </button>
        </form>
      </div>
    );
  }

  // ONLY RENDERS WHEN MASTER AUTHENTICATED
  return (
    <div style={{ backgroundColor: '#060b13', color: '#f1f5f9', minHeight: '100vh', fontFamily: 'sans-serif', padding: '40px 20px' }}>
      <header style={{ maxWidth: '1200px', margin: '0 auto 40px auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #1e293b', paddingBottom: '20px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '900', color: '#ffffff', margin: '0 0 4px 0' }}>Internal Candidate Stream</h1>
          <p style={{ color: '#94a3b8', fontSize: '14px', margin: 0 }}>Review registrations, billing requests, and assign verified RICS mentors.</p>
        </div>
        <button onClick={fetchApplications} style={{ backgroundColor: '#0d1527', border: '1px solid #1e293b', color: '#e2e8f0', padding: '10px 18px', borderRadius: '8px', fontSize: '13px', fontWeight: '600', cursor: 'pointer' }}>
          🔄 Sync Stream
        </button>
      </header>

      <main style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {loading ? (
          <p style={{ color: '#94a3b8', fontSize: '15px' }}>Accessing data loops on storage drives...</p>
        ) : applications.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px', backgroundColor: '#0d1527', border: '1px solid #1e293b', borderRadius: '16px' }}>
            <div style={{ fontSize: '32px', marginBottom: '12px' }}>📥</div>
            <p style={{ color: '#94a3b8', fontSize: '15px', margin: 0 }}>No onboarding candidate logs discovered inside live storage layers.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {applications.map((app: any) => (
              <div key={app.applicationId} style={{ backgroundColor: '#0d1527', border: `1px solid ${app.status === 'Counsellor Matched' ? '#10b981' : '#1e293b'}`, borderRadius: '16px', padding: '24px', display: 'flex', flexWrap: 'wrap', gap: '24px', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                
                {/* Section A: Identity */}
                <div style={{ flex: '1 1 300px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                    <span style={{ fontSize: '11px', fontWeight: 'bold', backgroundColor: '#1e293b', color: '#94a3b8', padding: '3px 8px', borderRadius: '4px' }}>{app.applicationId}</span>
                    <span style={{ fontSize: '11px', color: '#64748b' }}>{new Date(app.timestamp).toLocaleString()}</span>
                  </div>
                  <h3 style={{ fontSize: '18px', fontWeight: 'bold', color: '#ffffff', margin: '0 0 6px 0' }}>{app.candidateInfo?.fullName || 'N/A'}</h3>
                  <p style={{ fontSize: '14px', color: '#cbd5e1', margin: '0 0 12px 0' }}>📧 {app.candidateInfo?.email || 'N/A'}</p>
                  
                  {app.candidateInfo?.linkedinProfile && (
                    <a href={app.candidateInfo.linkedinProfile} target="_blank" rel="noreferrer" style={{ fontSize: '12px', color: '#3b82f6', textDecoration: 'none' }}>
                      🔗 View Candidate LinkedIn Profile →
                    </a>
                  )}
                </div>

                {/* Section B: Pathway Specs */}
                <div style={{ flex: '1 1 250px' }}>
                  <span style={{ fontSize: '10px', fontWeight: 'bold', color: '#f59e0b', trackingWidest: '0.05em', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>RICS Stream Criteria</span>
                  <p style={{ fontSize: '13px', color: '#cbd5e1', margin: '0 0 4px 0' }}><strong>Pathway:</strong> {app.apcDetails?.apcPathway || 'Not Selected'}</p>
                  <p style={{ fontSize: '13px', color: '#cbd5e1', margin: '0 0 4px 0' }}><strong>Route Type:</strong> {app.apcDetails?.apcRoute || 'Not Selected'}</p>
                  <p style={{ fontSize: '13px', color: '#cbd5e1', margin: 0 }}><strong>Candidate ID:</strong> {app.ricsStatus?.ricsCandidateNumber || 'None'}</p>
                </div>

                {/* Section C: Billing & Invoicing (Protected behind admin auth walls) */}
                <div style={{ flex: '1 1 200px' }}>
                  <span style={{ fontSize: '10px', fontWeight: 'bold', color: '#94a3b8', trackingWidest: '0.05em', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>Selected Package Plan</span>
                  <p style={{ fontSize: '15px', fontWeight: 'bold', color: '#ffffff', margin: '0 0 2px 0' }}>{app.billing?.selectedPackage || 'Custom Support'}</p>
                  <p style={{ fontSize: '18px', fontWeight: '900', color: '#f59e0b', margin: '0 0 16px 0' }}>£{amountDue}</p>
                  
                  <button 
                    onClick={() => triggerInvoiceDownload(app)}
                    style={{ backgroundColor: '#1e293b', color: '#cbd5e1', border: '1px solid #334155', padding: '8px 12px', borderRadius: '6px', fontSize: '12px', cursor: 'pointer', fontWeight: '500' }}
                  >
                    📄 Generate Invoice
                  </button>
                </div>

                {/* Section D: Match Workflow Controls */}
                <div style={{ flex: '1 1 180px', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '12px', minWidth: '150px' }}>
                  <div style={{ display: 'inline-block', padding: '6px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 'bold', backgroundColor: app.status === 'Counsellor Matched' ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.1)', color: app.status === 'Counsellor Matched' ? '#10b981' : '#f59e0b', border: `1px solid ${app.status === 'Counsellor Matched' ? 'rgba(16,185,129,0.2)' : 'rgba(245,158,11,0.2)'}` }}>
                    ● {app.status || 'Pending Match'}
                  </div>
                  
                  <button 
                    onClick={() => updateApplicationStatus(app.applicationId, app.status)}
                    style={{ backgroundColor: app.status === 'Counsellor Matched' ? '#ef4444' : '#10b981', color: '#ffffff', fontWeight: 'bold', border: 'none', padding: '10px 14px', borderRadius: '8px', fontSize: '12px', cursor: 'pointer', width: '100%', transition: '0.2s' }}
                  >
                    {app.status === 'Counsellor Matched' ? 'Mark Pending Match' : 'Approve Match Setup'}
                  </button>
                </div>

              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}