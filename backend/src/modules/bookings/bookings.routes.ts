import {Router} from 'express';
import {authenticate} from '../../middleware/auth.middleware.js';
import {validate} from '../../middleware/validate.middleware.js';
import {createBookingSchema,cancelBookingSchema} from './bookings.schemas.js';
import {bookingsController} from './bookings.controller.js';
export const bookingRoutes=Router();
bookingRoutes.post('/events/:id/book',authenticate,validate(createBookingSchema),bookingsController.create);
bookingRoutes.get('/bookings/me',authenticate,bookingsController.mine);
bookingRoutes.post('/bookings/:id/cancel',authenticate,validate(cancelBookingSchema),bookingsController.cancel);
