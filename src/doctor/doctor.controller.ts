import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { DoctorService } from './doctor.service';
import { CreateDoctorDto } from './dto/create-doctor.dto';
import { Doctor } from './entities/doctor.entity';
import { ApiTags, ApiQuery, ApiResponse } from '@nestjs/swagger';

@ApiTags('Doctors') // Groups endpoints in Swagger UI
@Controller('doctors')
export class DoctorController {
  constructor(private readonly doctorService: DoctorService) {}

  // POST /doctors -> create doctor
  @Post()
  @ApiResponse({
    status: 201,
    description: 'Doctor created successfully',
    type: Doctor,
  })
  async createDoctor(
    @Body() createDoctorDto: CreateDoctorDto,
  ): Promise<Doctor> {
    return this.doctorService.create(createDoctorDto);
  }

  // GET /doctors?specialization=Cardiology -> list doctors
  @Get()
  @ApiQuery({
    name: 'specialization',
    required: false,
    description: 'Filter by specialization',
  })
  @ApiResponse({ status: 200, description: 'List of doctors', type: [Doctor] })
  async getDoctors(
    @Query('specialization') specialization?: string,
  ): Promise<Doctor[]> {
    return this.doctorService.findAll(specialization);
  }
}
