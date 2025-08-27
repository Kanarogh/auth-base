// src/auth/dtos/signup.dto.ts
import { IsEmail, IsNotEmpty, MinLength } from 'class-validator';
export class SignupDto {
  @IsNotEmpty() nome: string;
  @IsEmail() email: string;
  @MinLength(8) senha: string;
}
