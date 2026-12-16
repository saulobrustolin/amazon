import { IsArray, IsNumber, IsObject, IsString } from "class-validator";

export class RecordsTrackingOrderShopeeDto {
    
    @IsString()
    tracking_name: string;

    @IsNumber()
    actual_time: number;
}

export class SlsTrackingInfoTrackingOrderShopeeDto {
    
    @IsString()
    sls_tn: string;

    @IsArray()
    records: RecordsTrackingOrderShopeeDto[];
}

export class TrackingOrderShopeeDataDto {
    @IsObject()
    sls_tracking_info: SlsTrackingInfoTrackingOrderShopeeDto;
}

export class TrackingOrderShopeeDto {
    data: TrackingOrderShopeeDataDto;
}