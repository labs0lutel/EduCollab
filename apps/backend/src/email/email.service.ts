import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private transporter: nodemailer.Transporter;

  constructor(private configService: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: this.configService.get<string>('email.host'),
      port: this.configService.get<number>('email.port'),
      secure: this.configService.get<boolean>('email.secure'),
      auth: {
        user: this.configService.get<string>('email.auth.user'),
        pass: this.configService.get<string>('email.auth.pass'),
      },
    });
  }

  async sendTeamInvitation(
    to: string,
    teamName: string,
    inviterName: string,
    invitationId: string,
    frontendOrigin: string
  ): Promise<void> {
    const acceptUrl = `${frontendOrigin}/teams/invitations/${invitationId}/accept`;
    const rejectUrl = `${frontendOrigin}/teams/invitations/${invitationId}/reject`;

    const mailOptions = {
      from: this.configService.get<string>('email.from'),
      to,
      subject: `You're invited to join ${teamName}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>You've been invited to join a team!</h2>
          <p><strong>${inviterName}</strong> has invited you to join <strong>${teamName}</strong>.</p>

          <div style="margin: 30px 0;">
            <a href="${acceptUrl}" style="background-color: #4CAF50; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; margin-right: 10px;">Accept Invitation</a>
            <a href="${rejectUrl}" style="background-color: #f44336; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;">Decline Invitation</a>
          </div>

          <p>If the buttons don't work, you can copy and paste these links:</p>
          <p><strong>Accept:</strong> ${acceptUrl}</p>
          <p><strong>Decline:</strong> ${rejectUrl}</p>

          <hr style="margin: 30px 0;">
          <p style="color: #666; font-size: 14px;">
            This invitation will expire in 7 days. If you have any questions, please contact the team administrator.
          </p>
        </div>
      `,
    };

    try {
      await this.transporter.sendMail(mailOptions);
    } catch (error) {
      console.error('Failed to send email:', error);
      // In a production app, you might want to throw an error or log this properly
    }
  }
}