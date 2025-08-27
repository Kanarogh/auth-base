// src/users/dtos/create-user.dto.ts
import { IsEmail, IsNotEmpty, MinLength } from 'class-validator';
export class CreateUserDto {
  @IsNotEmpty() nome: string;
  @IsEmail() email: string;
  @MinLength(8) password: string;
}
