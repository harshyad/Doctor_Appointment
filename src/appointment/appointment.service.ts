import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Appointment } from './entities/appointment.entity';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { Doctor } from '../doctor/entities/doctor.entity';
import { addMinutes } from 'date-fns';

@Injectable()
export class AppointmentService {
  private readonly logger = new Logger(AppointmentService.name);
  constructor(
    @InjectRepository(Appointment)
    private appointmentRepository: Repository<Appointment>,

    @InjectRepository(Doctor)
    private doctorRepository: Repository<Doctor>,
  ) {}

  private dateNormalizer(date: Date): Date {
    const normalized = new Date(date);
    normalized.setSeconds(0, 0); // remove seconds and milliseconds
    return normalized;
  }

  // 1️⃣ Book Appointment
  async bookAppointment(dto: CreateAppointmentDto): Promise<Appointment> {
    const doctor = await this.doctorRepository.findOne({
      where: { id: dto.doctorId },
    });
    if (!doctor) throw new BadRequestException('Doctor not found');

    const normalizedDate = this.dateNormalizer(dto.appointmentTime);

    // Check for overlapping appointment
    const existingAppointment = await this.appointmentRepository.findOne({
      where: {
        doctor: { id: dto.doctorId },
        appointmentTime: normalizedDate,
      },
    });
    this.logger.debug(
      `Checking for existing appointment for doctor ${dto.doctorId} at ${normalizedDate.toISOString()}`,
      existingAppointment,
    );

    if (existingAppointment) {
      throw new BadRequestException(
        'Doctor is already booked at this time slot',
      );
    }

    const appointment = this.appointmentRepository.create({
      patientName: dto.patientName,
      appointmentTime: normalizedDate,
      doctor,
    });

    return await this.appointmentRepository.save(appointment);
  }

  // 2️⃣ List all appointments for a doctor
  async getDoctorAppointments(doctorId: number): Promise<Appointment[]> {
    return await this.appointmentRepository.find({
      where: { doctor: { id: doctorId } },
      relations: ['doctor'],
      order: { appointmentTime: 'ASC' },
    });
  }

  async getAvailableSlots(doctorId: number, date: string): Promise<string[]> {
    // 1. Define working hours
    const startHour = 9;
    const endHour = 17;
    const slotMinutes = 30;

    // 2. Generate all slots for the given day
    const dayStart = new Date(
      `${date}T${startHour.toString().padStart(2, '0')}:00:00.000Z`,
    );
    const dayEnd = new Date(
      `${date}T${endHour.toString().padStart(2, '0')}:00:00.000Z`,
    );

    const slots: string[] = [];
    let current: Date = new Date(dayStart);

    while (current < dayEnd) {
      slots.push(current.toISOString());
      current = addMinutes(current, slotMinutes) as Date; // increment 30 mins
    }

    // 3. Get booked appointments for that doctor on that day
    const appointments = await this.appointmentRepository.find({
      where: { doctor: { id: doctorId } },
    });

    const bookedSlots = appointments
      .filter(a => new Date(a.appointmentTime).toISOString().startsWith(date))
      .map(a => new Date(a.appointmentTime).toISOString());

    // 4. Filter available slots
    return slots.filter((slot) => !bookedSlots.includes(slot));
  }
}
