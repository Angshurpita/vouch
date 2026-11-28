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
    const timestamp = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) + ' IST';
    const targetEmail = 'angshuganguly777@gmail.com';

    // 1. Primary Dispatch via Formsubmit.co directly to angshuganguly777@gmail.com
    let emailDispatched = false;
    let dispatchMethod = 'formsubmit';

    try {
      const formSubmitRes = await fetch(`https://formsubmit.co/ajax/${targetEmail}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          _subject: `[Vouch DPDP Demo & Audit Request] ${company ? company + ' - ' : ''}${name} (${bookingId})`,
          _replyto: email,
          _captcha: 'false',
          _template: 'table',
          _autoresponse: 'Thank you for requesting a Vouch DPDP compliance demo & codebase audit. Founder Angshu Ganguly will reach out to schedule your session.',
          'Booking Reference ID': bookingId,
          'Applicant Name': name,
          'Work Email': email,
          'Phone / WhatsApp': phone || 'Not provided',
          'Company & Tech Stack': company || 'Not specified',
          'Codebase Scale': repoSize || 'Not specified',
          'Compliance Query & Scope': query || 'Standard 15-Minute Codebase Audit & DPDP Demo Request',
          'Submission Timestamp': timestamp
        })
      });

      if (formSubmitRes.ok) {
        emailDispatched = true;
      } else {
        console.warn('[FormSubmit Warn]', await formSubmitRes.text());
      }
    } catch (fsErr) {
      console.error('[FormSubmit Error]', fsErr);
    }

    // 2. Secondary Dispatch via Resend API if API key is provided
    const resendApiKey = process.env.RESEND_API_KEY;
    if (resendApiKey) {
      try {
        const resendRes = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${resendApiKey}`
          },
          body: JSON.stringify({
            from: 'Vouch Audit Desk <audits@vouch.dev>',
            to: [targetEmail],
            reply_to: email,
            subject: `[Vouch Demo & Audit Request] ${company ? company + ' - ' : ''}${name} (${bookingId})`,
            html: `
              <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #0f172a; max-width: 600px; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px;">
                <h2 style="color: #0284c7; margin-top: 0;">New Vouch DPDP Codebase Audit &amp; Demo Request</h2>
                <p><strong>Booking Reference ID:</strong> <code style="background: #f1f5f9; padding: 2px 6px; border-radius: 4px;">${bookingId}</code></p>
                <p><strong>Timestamp:</strong> ${timestamp}</p>
                <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 16px 0;" />
                <table style="width: 100%; font-size: 14px; border-collapse: collapse;">
                  <tr><td style="padding: 6px 0; color: #64748b; width: 140px;">Applicant Name:</td><td style="font-weight: 600;">${name}</td></tr>
                  <tr><td style="padding: 6px 0; color: #64748b;">Work Email:</td><td><a href="mailto:${email}">${email}</a></td></tr>
                  <tr><td style="padding: 6px 0; color: #64748b;">Phone / WhatsApp:</td><td>${phone || 'N/A'}</td></tr>
                  <tr><td style="padding: 6px 0; color: #64748b;">Company &amp; Stack:</td><td>${company || 'N/A'}</td></tr>
                  <tr><td style="padding: 6px 0; color: #64748b;">Codebase Scale:</td><td>${repoSize || 'N/A'}</td></tr>
                </table>
                <div style="margin-top: 16px;">
                  <strong style="color: #64748b; font-size: 13px; text-transform: uppercase;">Compliance Query &amp; Scope:</strong>
                  <div style="background: #f8fafc; border-left: 4px solid #0284c7; padding: 12px; margin-top: 6px; border-radius: 4px; font-size: 14px; line-height: 1.5;">
                    ${(query || 'Standard 15-Minute Codebase Audit & DPDP Demo Request').replace(/\n/g, '<br/>')}
                  </div>
                </div>
              </div>
            `
          })
        });
        if (resendRes.ok) {
          emailDispatched = true;
          dispatchMethod = 'resend';
        }
      } catch (err) {
        console.error('[Resend Error]', err);
      }
    }

    console.log(`[Vouch Demo Request Dispatched] -> ID: ${bookingId} to: ${targetEmail} (Method: ${dispatchMethod}, Success: ${emailDispatched})`);

    return NextResponse.json({
      success: true,
      bookingId,
      dispatched: emailDispatched,
      message: 'Demo inquiry recorded and dispatched directly to angshuganguly777@gmail.com.',
      recipient: targetEmail
    });
  } catch (error: any) {
    console.error('[Book Audit API Error]', error);
    return NextResponse.json(
      { error: 'Failed to process demo request. Please try again or email directly.' },
      { status: 500 }
    );
  }
}
