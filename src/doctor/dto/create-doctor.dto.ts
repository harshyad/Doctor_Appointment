import { ApiProperty } from '@nestjs/swagger';
import { IsString, Length } from 'class-validator';

export class CreateDoctorDto {
  @ApiProperty({
    example: 'Dr. John Doe',
    description: 'Full name of the doctor',
  })
  @IsString()
  @Length(2, 50)
  name: string;

  @ApiProperty({ example: 'Cardiology', description: 'Doctor specialization' })
  @IsString()
  @Length(2, 50)
  specialization: string;
}
