import { Controller, Post, Body, Get, Param, Query } from '@nestjs/common';
import { AppointmentService } from './appointment.service';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { Appointment } from './entities/appointment.entity';

@Controller('appointments')
export class AppointmentController {
  constructor(private readonly appointmentService: AppointmentService) {}

  // POST /appointments -> book an appointment
  @Post()
  async book(@Body() dto: CreateAppointmentDto): Promise<Appointment> {
    return this.appointmentService.bookAppointment(dto);
  }

  // GET /appointments/doctor/:id -> get all appointments for a doctor
  @Get('doctor/:id')
  async getDoctorAppointments(@Param('id') id: number): Promise<Appointment[]> {
    return this.appointmentService.getDoctorAppointments(Number(id));
  }

  // GET /appointments/available?doctorId=1&date=2025-08-05
  @Get('available')
  async getAvailableSlots(
    @Query('doctorId') doctorId: number,
    @Query('date') date: string, // Format: YYYY-MM-DD
  ) {
    return this.appointmentService.getAvailableSlots(Number(doctorId), date);
  }
}
