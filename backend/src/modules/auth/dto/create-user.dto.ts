import { IsEmail, IsNotEmpty, IsString, IsStrongPassword, MaxLength, MinLength } from "class-validator";
import { Match } from "../../../validators/match.decorator.js";

export class CreateUserDto {
    @MaxLength(60, { message: 'O nome deve ter no máximo 60 caracteres' })
    @IsString({ message: 'O nome é obrigatório' })
    @IsNotEmpty({ message: 'O nome é obrigatório' })
    name: string;

    @IsEmail()
    @IsNotEmpty({ message: 'O e-mail é obrigatório' })
    email: string;

    @IsNotEmpty({ message: 'A senha é obrigatória' })
    @IsStrongPassword({ minLength: 8, minSymbols: 1 })
    @MaxLength(48, { message: 'A senha deve ter no máximop 48 caracteres' })
    password: string;
    
    @IsNotEmpty({ message: 'A confirmação de senha é obrigatória' })
    @MaxLength(48, { message: 'A senha deve ter no máximop 48 caracteres' })
    @Match('password', {
        message: 'As senhas não correspondem'
    })
    confirmPassword: string;
}