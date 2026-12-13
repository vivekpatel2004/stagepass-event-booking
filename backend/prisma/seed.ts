import 'dotenv/config';
import bcrypt from 'bcryptjs';
import {PrismaClient} from '@prisma/client';
const prisma=new PrismaClient();
async function main(){
 const email=(process.env.ADMIN_EMAIL||'admin@example.com').toLowerCase();
 const password=process.env.ADMIN_PASSWORD;
 if(!password||password.length<12) throw new Error('Set ADMIN_PASSWORD (at least 12 characters) before seeding');
 const passwordHash=await bcrypt.hash(password,Number(process.env.BCRYPT_ROUNDS||12));
 await prisma.user.upsert({where:{email},update:{name:process.env.ADMIN_NAME||'StagePass Admin',passwordHash,role:'ADMIN'},create:{name:process.env.ADMIN_NAME||'StagePass Admin',email,passwordHash,role:'ADMIN'}});
 const existing=await prisma.event.count();
 if(existing===0){
  const now=Date.now();
  await prisma.event.createMany({data:[
   {code:'CON-2027-01',name:'The Emerald Sessions',description:'An evening of live music and discovery.',venue:'The Grand Pavilion, New Delhi',category:'Concert',startsAt:new Date(now+14*86400000),ticketPrice:1499,totalSeats:450,availableSeats:450,imageUrl:'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=1200'},
   {code:'CON-2027-02',name:'Future Forward Summit',description:'Ideas, technology and the people building tomorrow.',venue:'Bharat Mandapam, New Delhi',category:'Conference',startsAt:new Date(now+25*86400000),ticketPrice:2499,totalSeats:800,availableSeats:800,imageUrl:'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200'},
   {code:'SPT-2027-03',name:'Champions Night',description:'A night of competitive sport and community.',venue:'Indira Gandhi Arena, New Delhi',category:'Sports',startsAt:new Date(now+35*86400000),ticketPrice:899,totalSeats:1200,availableSeats:1200,imageUrl:'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=1200'},
   {code:'THR-2027-04',name:'The Last Act',description:'A contemporary theatre performance with a live ensemble.',venue:'Kamani Auditorium, New Delhi',category:'Theatre',startsAt:new Date(now+42*86400000),ticketPrice:1199,totalSeats:350,availableSeats:350,imageUrl:'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=1200'},
   {code:'OTH-2027-05',name:'Art After Hours',description:'An evening of independent art, conversation and creative workshops.',venue:'Lodhi Art District, New Delhi',category:'Other',startsAt:new Date(now+50*86400000),ticketPrice:499,totalSeats:180,availableSeats:180,imageUrl:'https://images.unsplash.com/photo-1531058020387-3be344556be6?w=1200'}
  ]});
 }
 console.info(`Admin account seeded: ${email}`);
}
main().finally(()=>prisma.$disconnect());
