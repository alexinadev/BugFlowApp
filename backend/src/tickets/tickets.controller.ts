import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  NotFoundException,
} from '@nestjs/common';
import {
  TicketsService,
  CreateTicketDto,
  Ticket,
  UpdateTicketStatusDto,
  AssignTicketDto,
  AddCommentDto,
} from './tickets.service';

@Controller('api/tickets')
export class TicketsController {
  constructor(private readonly ticketsService: TicketsService) {}

  @Post()
  create(@Body() createTicketDto: CreateTicketDto): Ticket {
    return this.ticketsService.create(createTicketDto);
  }

  @Get()
  findAll(): Ticket[] {
    return this.ticketsService.findAll();
  }

  @Get('user/:userId')
  findByUser(@Param('userId') userId: string): Ticket[] {
    return this.ticketsService.findByUser(userId);
  }

  @Get(':id')
  findOne(@Param('id') id: string): Ticket {
    const ticket = this.ticketsService.findOne(id);
    if (!ticket) {
      throw new NotFoundException(`Ticket with ID ${id} not found`);
    }
    return ticket;
  }

  @Patch(':id/status')
  updateStatus(
    @Param('id') id: string,
    @Body() updateStatusDto: UpdateTicketStatusDto,
  ): Ticket {
    return this.ticketsService.updateStatus(id, updateStatusDto.status);
  }

  @Patch(':id/assign')
  assign(@Param('id') id: string, @Body() assignDto: AssignTicketDto): Ticket {
    return this.ticketsService.assign(id, assignDto.assignedTo);
  }

  @Post(':id/comments')
  addComment(
    @Param('id') ticketId: string,
    @Body() addCommentDto: AddCommentDto,
  ) {
    return this.ticketsService.addComment(ticketId, addCommentDto);
  }

  @Get(':id/comments')
  getComments(@Param('id') ticketId: string) {
    return this.ticketsService.getComments(ticketId);
  }
}
