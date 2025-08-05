import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsString } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateAppointmentDto {
  @ApiProperty({ example: 1, description: 'ID of the doctor' })
  @IsInt()
  @Type(() => Number)
  doctorId: number;

  @ApiProperty({ example: 'Alice Johnson', description: 'Patient full name' })
  @IsString()
  @IsNotEmpty()
  patientName: string;

  @ApiProperty({ example: '2025-08-05T14:30:00.000Z', description: 'Appointment time in ISO format' })
  @IsNotEmpty()
  appointmentTime: Date;
}
