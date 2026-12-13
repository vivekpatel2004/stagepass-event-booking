import {asyncHandler} from '../../shared/utils/async-handler.js';
import {adminService} from './admin.service.js';
export const adminController={
 dashboard:asyncHandler(async(_req,res)=>{res.json(await adminService.dashboard());}),
 events:asyncHandler(async(req,res)=>{
  const rawPage=Number(req.query.page),rawLimit=Number(req.query.limit);
  const page=Number.isSafeInteger(rawPage)&&rawPage>0?rawPage:1;
  const limit=Number.isSafeInteger(rawLimit)&&rawLimit>0?Math.min(rawLimit,50):20;
  res.json(await adminService.listEvents(page,limit));
 })
};
