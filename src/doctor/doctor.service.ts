import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Doctor } from './entities/doctor.entity';
import { CreateDoctorDto } from './dto/create-doctor.dto';

@Injectable()
export class DoctorService {
  constructor(
    @InjectRepository(Doctor)
    private doctorRepository: Repository<Doctor>,
  ) {}

  // Create doctor
  async create(createDoctorDto: CreateDoctorDto): Promise<Doctor> {
    const doctor = this.doctorRepository.create(createDoctorDto);
    return await this.doctorRepository.save(doctor);
  }

  // List doctors with optional specialization filter
  async findAll(specialization?: string): Promise<Doctor[]> {
    if (specialization) {
      return await this.doctorRepository.find({
        where: { specialization: Like(`%${specialization}%`) },
      });
    }
    return await this.doctorRepository.find();
  }
}
