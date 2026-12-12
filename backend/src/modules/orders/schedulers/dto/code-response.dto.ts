import { IsArray, IsBoolean, IsEnum, IsOptional, IsString } from "class-validator";

export enum StatusCode {
    Delivering = "DELIVERING",
    Delivered = "DELIVERED"
}

export class CodeModuleLatestTraceGroupResponseDto {
    
    @IsString()
    nodeDesc: string;
}

export class CodeModuleLatestTraceResponseDto {
    
    @IsString()
    timeStr: string;

    group: CodeModuleLatestTraceGroupResponseDto
}

export class CodeModuleResponseDto {
    @IsString()
    mailNo: string;

    @IsEnum(StatusCode)
    @IsOptional()
    status?: StatusCode;

    @IsOptional()
    latestTrace: CodeModuleLatestTraceResponseDto
}

export class CodeResponseDto {
    @IsBoolean()
    success: boolean;

    @IsArray()
    module: CodeModuleResponseDto[]
}