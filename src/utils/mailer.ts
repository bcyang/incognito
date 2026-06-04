import nodemailer from 'nodemailer';

export interface MailOptions {
  to: string;
  subject: string;
  body: string;
  dryRun?: boolean;
}

export class Mailer {
  async send(options: MailOptions): Promise<{ success: boolean; details: string }> {
    if (options.dryRun) {
      console.log(`\n[DRY RUN] Email to: ${options.to}`);
      console.log(`[DRY RUN] Subject: ${options.subject}`);
      console.log(`[DRY RUN] Body:\n${options.body}\n`);
      return { success: true, details: 'Dry run email generated successfully.' };
    }

    // Actual email sending logic would go here
    // Requires SMTP configuration via env vars
    return { success: false, details: 'SMTP not configured. Email not sent.' };
  }

  generateCCPATemplate(pii: any): { subject: string; body: string } {
    const subject = `CCPA Data Deletion Request - ${pii.name || 'Consumer'}`;
    const body = `
To Whom It May Concern,

I am writing to exercise my rights under the California Consumer Privacy Act (CCPA). 
I request that you delete all personal information that you have collected about me.

My Information:
- Name: ${pii.name || 'N/A'}
- Email: ${pii.email || 'N/A'}
- Phone: ${pii.phone || 'N/A'}

Please confirm once this request has been processed.

Regards,
${pii.name || 'Consumer'}
    `.trim();

    return { subject, body };
  }
}
