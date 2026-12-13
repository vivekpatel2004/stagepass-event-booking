import {Router} from 'express';
import {authenticate} from '../../middleware/auth.middleware.js';
import {requireAdmin} from '../../middleware/authorize.middleware.js';
import {adminController} from './admin.controller.js';
export const adminRoutes=Router();
adminRoutes.use(authenticate,requireAdmin);
adminRoutes.get('/dashboard',adminController.dashboard);
adminRoutes.get('/events',adminController.events);
