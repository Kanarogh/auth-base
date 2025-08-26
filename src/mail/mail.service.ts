// src/mail/mail.service.ts
import { Injectable } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';

@Injectable()
export class MailService {
  constructor(private mailer: MailerService) {}

  async sendResetCode(email: string, code: string) {
    await this.mailer.sendMail({
      to: email,
      subject: 'Seu código de redefinição',
      text: `Seu código é: ${code}`,
      html: `<p>Seu código é: <b>${code}</b></p>`,
    });
  }
}
