import {test,expect} from '@playwright/test';
import type {Page,Route} from '@playwright/test';

const event={
 id:'event-1',code:'E2E-2027-01',name:'Emerald Test Sessions',description:'An e2e event.',
 venue:'Test Pavilion',category:'Concert',imageUrl:null,startsAt:'2035-01-01T19:00:00.000Z',
 ticketPrice:120,totalSeats:20,availableSeats:20
};
const user={id:'attendee-1',name:'Test Attendee',email:'attendee@example.test',role:'ATTENDEE',createdAt:'2030-01-01T00:00:00.000Z'};
const booking={id:'booking-1',reference:'SP-E2E123',userId:user.id,eventId:event.id,tickets:1,unitPrice:120,totalPrice:120,status:'CONFIRMED',bookedAt:'2030-01-01T00:00:00.000Z',event};
const corsHeaders={
 'Access-Control-Allow-Origin':'http://127.0.0.1:5173',
 'Access-Control-Allow-Credentials':'true',
 'Access-Control-Allow-Headers':'Content-Type, Authorization',
 'Access-Control-Allow-Methods':'GET, POST, PUT, DELETE, OPTIONS'
};

async function respond(route:Route,status:number,body:unknown){
 await route.fulfill({status,headers:corsHeaders,contentType:'application/json',body:JSON.stringify(body)});
}

async function mockApi(page:Page,options:{loginFails?:boolean}={}){
 const eventQueries:string[]=[];
 let bookingCreated=false;
 await page.route('https://images.unsplash.com/**',route=>route.abort());
 await page.route('**/api/**',async route=>{
  const req=route.request(),url=new URL(req.url()),path=url.pathname,method=req.method();
  if(method==='OPTIONS'){await route.fulfill({status:204,headers:corsHeaders});return;}
  if(path==='/api/auth/refresh'){await respond(route,401,{error:{code:'UNAUTHORIZED',message:'No session'}});return;}
  if(path==='/api/auth/register'||path==='/api/auth/login'){
   if(options.loginFails&&path.endsWith('/login')){await respond(route,401,{error:{code:'UNAUTHORIZED',message:'Email or password is incorrect'}});return;}
   if(path.endsWith('/register')){
    const body=req.postDataJSON() as Record<string,unknown>;
    expect(body).not.toHaveProperty('role');
   }
   await respond(route,path.endsWith('/register')?201:200,{user,accessToken:'test-access-token'});return;
  }
  if(path==='/api/events/search'){
   const q=url.searchParams.get('q')||'';
   eventQueries.push(q);
   const events=q.toLowerCase().includes('no-such-event')?[]:[event];
   await respond(route,200,{events,pagination:{page:1,limit:12,total:events.length,totalPages:events.length?1:0}});return;
  }
  if(path===`/api/events/${event.id}`&&method==='GET'){await respond(route,200,{event});return;}
  if(path===`/api/events/${event.id}/book`&&method==='POST'){
   bookingCreated=true;
   await respond(route,201,{booking});return;
  }
  if(path==='/api/bookings/me'){
   await respond(route,200,{bookings:bookingCreated?[booking]:[]});return;
  }
  await respond(route,404,{error:{code:'NOT_FOUND',message:`Unexpected mocked request: ${method} ${path}`}});
 });
 return {eventQueries};
}

test('public discovery and event search render results and empty states',async({page})=>{
 const {eventQueries}=await mockApi(page);
 await page.goto('/');
 await expect(page.getByRole('heading',{name:/make room for/i})).toBeVisible();
 await expect(page.getByRole('heading',{name:/upcoming events/i})).toBeVisible();
 await expect(page.getByRole('heading',{name:event.name})).toBeVisible();
 await page.getByRole('textbox',{name:'Search events'}).fill('no-such-event');
 await expect(page.getByText('No events found')).toBeVisible();
 expect(eventQueries).toContain('no-such-event');
});

test('attendee registration, booking confirmation and booking history work end to end',async({page})=>{
 await mockApi(page);
 await page.goto('/auth');
 await page.getByRole('button',{name:'Create account'}).first().click();
 await page.getByLabel('Full name').fill(user.name);
 await page.getByLabel('Email address').fill(user.email);
 await page.getByPlaceholder('At least 10 characters').fill('safe-e2e-password');
 await page.getByRole('button',{name:'Create account'}).click();
 await expect(page.getByRole('heading',{name:/upcoming events/i})).toBeVisible();
 await page.getByRole('button',{name:'Book tickets'}).click();
 await page.getByRole('button',{name:'Confirm booking'}).click();
 await expect(page.getByText(booking.reference).first()).toBeVisible();
 await page.getByRole('button',{name:'View My Bookings'}).click();
 await expect(page.getByRole('heading',{name:'My bookings'})).toBeVisible();
 await expect(page.getByText('Booking confirmed')).toBeVisible();
 await expect(page.getByText(booking.reference).first()).toBeVisible();
});

test('surfaces sign-in errors and protects the administrator route',async({page})=>{
 await mockApi(page,{loginFails:true});
 await page.goto('/auth');
 await page.getByLabel('Email address').fill(user.email);
 await page.getByPlaceholder('Your password').fill('wrong-password');
 await page.getByRole('button',{name:'Sign in'}).click();
 await expect(page.getByRole('alert')).toHaveText('Email or password is incorrect');
 await page.goto('/admin');
 await expect(page.getByRole('heading',{name:'Good to see you.'})).toBeVisible();
});
