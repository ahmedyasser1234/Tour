import { IsString, IsEmail, IsOptional } from 'class-validator';

export class CreateDriverDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsString()
  phone: string;

  @IsOptional()
  @IsString()
  imageUrl?: string;
}
