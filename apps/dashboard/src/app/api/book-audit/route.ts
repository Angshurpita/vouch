import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, company, repoSize, query, phone } = body;

    if (!name || !email) {
      return NextResponse.json(
        { error: 'Name and email are required fields.' },
        { status: 400 }
      );
    }

    const bookingId = `VOUCH-AUDIT-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    const timestamp = new Date().toISOString();

    const formattedPayload = {
      bookingId,
      timestamp,
      recipient: 'angshuganguly777@gmail.com',
      applicant: {
        name,
        email,
        phone: phone || 'Not provided',
        company: company || 'Not specified',
        repoSize: repoSize || 'Not specified',
        complianceQuery: query || 'Standard 15-Minute Codebase Audit & DPDP Demo Request'
      }
    };

    console.log('[Vouch Demo Request Received] -> Dispatching to angshuganguly777@gmail.com', JSON.stringify(formattedPayload, null, 2));

    // Optional dispatch via Resend API if configured
    const resendApiKey = process.env.RESEND_API_KEY;
    if (resendApiKey) {
      try {
        await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${resendApiKey}`
          },
          body: JSON.stringify({
            from: 'Vouch Audit Desk <audits@vouch.dev>',
            to: ['angshuganguly777@gmail.com'],
            reply_to: email,
            subject: `[Vouch Demo & Audit Request] ${company ? company + ' - ' : ''}${name} (${bookingId})`,
            html: `
              <h2>New Vouch DPDP Codebase Audit &amp; Demo Request</h2>
              <p><strong>Booking ID:</strong> ${bookingId}</p>
              <p><strong>Timestamp:</strong> ${timestamp}</p>
              <hr />
              <p><strong>Name:</strong> ${name}</p>
              <p><strong>Email:</strong> <a href="mailto:${email}">${email}</a></p>
              <p><strong>Phone:</strong> ${phone || 'N/A'}</p>
              <p><strong>Company &amp; Stack:</strong> ${company || 'N/A'}</p>
              <p><strong>Repo / Team Size:</strong> ${repoSize || 'N/A'}</p>
              <p><strong>Compliance Query:</strong></p>
              <blockquote style="background:#f1f5f9;padding:12px;border-left:4px solid #0284c7;">
                ${(query || 'Standard 15-Minute Codebase Audit & DPDP Demo Request').replace(/\n/g, '<br/>')}
              </blockquote>
            `
          })
        });
      } catch (err) {
        console.error('[Resend Error]', err);
      }
    }

    return NextResponse.json({
      success: true,
      bookingId,
      message: 'Demo and audit inquiry recorded successfully. Angshu Ganguly has been notified.',
      recipient: 'angshuganguly777@gmail.com'
    });
  } catch (error: any) {
    console.error('[Book Audit API Error]', error);
    return NextResponse.json(
      { error: 'Failed to process demo request. Please try again or email directly.' },
      { status: 500 }
    );
  }
}
