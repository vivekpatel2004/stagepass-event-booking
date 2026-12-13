import {prisma} from '../../config/database.js';
export const authRepository={
 findByEmail:(email:string)=>prisma.user.findUnique({where:{email}}),
 findById:(id:string)=>prisma.user.findUnique({where:{id},select:{id:true,name:true,email:true,role:true,createdAt:true}}),
 create:(data:{name:string;email:string;passwordHash:string})=>prisma.user.create({data,select:{id:true,name:true,email:true,role:true,createdAt:true}}),
 saveRefresh:(data:{tokenHash:string;userId:string;expiresAt:Date})=>prisma.refreshToken.create({data}),
 findRefresh:(tokenHash:string)=>prisma.refreshToken.findUnique({where:{tokenHash},include:{user:true}}),
 revokeRefresh:(tokenHash:string)=>prisma.refreshToken.updateMany({where:{tokenHash,revokedAt:null,expiresAt:{gt:new Date()}},data:{revokedAt:new Date()}}),
 invalidatePasswordResets:(userId:string)=>prisma.passwordResetToken.updateMany({where:{userId,usedAt:null},data:{usedAt:new Date()}}),
 createPasswordReset:(data:{tokenHash:string;userId:string;expiresAt:Date})=>prisma.passwordResetToken.create({data}),
 findPasswordReset:(tokenHash:string)=>prisma.passwordResetToken.findUnique({where:{tokenHash}})
};
