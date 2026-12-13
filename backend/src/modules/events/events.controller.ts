import {asyncHandler} from '../../shared/utils/async-handler.js';
import {eventsService} from './events.service.js';
export const eventsController={
 search:asyncHandler(async(req,res)=>res.json(await eventsService.search(res.locals.validated.query))),
 get:asyncHandler(async(req,res)=>res.json({event:await eventsService.get(req.params.id!)})),
 create:asyncHandler(async(req,res)=>res.status(201).json({event:await eventsService.create(req.body)})),
 update:asyncHandler(async(req,res)=>res.json({event:await eventsService.update(req.params.id!,req.body)})),
 addSeats:asyncHandler(async(req,res)=>res.json({event:await eventsService.addSeats(req.params.id!,req.body.seats)})),
 remove:asyncHandler(async(req,res)=>{await eventsService.remove(req.params.id!);res.status(204).send();})
};
