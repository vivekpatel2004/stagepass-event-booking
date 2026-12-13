import {asyncHandler} from '../../shared/utils/async-handler.js';
import {bookingsService} from './bookings.service.js';
export const bookingsController={
 create:asyncHandler(async(req,res)=>res.status(201).json({booking:await bookingsService.create(req.auth!.userId,req.params.id!,req.body.tickets)})),
 mine:asyncHandler(async(req,res)=>res.json({bookings:await bookingsService.list(req.auth!.userId)})),
 cancel:asyncHandler(async(req,res)=>res.json({booking:await bookingsService.cancel(req.auth!.userId,req.params.id!)}))
};
