import { Controller, Get, Post, Body, Param, NotFoundException } from '@nestjs/common'
import { TicketsService, CreateTicketDto, Ticket } from './tickets.service'

@Controller('api/tickets')
export class TicketsController {
  constructor(private readonly ticketsService: TicketsService) {}

  @Post()
  create(@Body() createTicketDto: CreateTicketDto): Ticket {
    return this.ticketsService.create(createTicketDto)
  }

  @Get()
  findAll(): Ticket[] {
    return this.ticketsService.findAll()
  }

  @Get(':id')
  findOne(@Param('id') id: string): Ticket {
    const ticket = this.ticketsService.findOne(id)
    if (!ticket) {
      throw new NotFoundException(`Ticket with ID ${id} not found`)
    }
    return ticket
  }
}
