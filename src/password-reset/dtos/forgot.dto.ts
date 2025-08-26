// src/password-reset/dtos/forgot.dto.ts
import { IsEmail } from 'class-validator';
export class ForgotDto { @IsEmail() email: string; }
