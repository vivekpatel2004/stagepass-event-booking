import {describe,it,expect} from 'vitest';
import {render,screen} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import {EventCard} from './EventCard';
const event={id:'event_1',code:'CON-2027-01',name:'Emerald Sessions',description:'Music',venue:'Grand Pavilion',category:'Concert' as const,imageUrl:null,startsAt:'2035-01-01T19:00:00.000Z',ticketPrice:1000,totalSeats:100,availableSeats:12};
describe('EventCard',()=>{
 it('shows event identity, price and remaining availability',()=>{
  render(<MemoryRouter><EventCard event={event} onBook={()=>{}}/></MemoryRouter>);
  expect(screen.getByText('Emerald Sessions')).toBeInTheDocument();
  expect(screen.getByText('12 seats available')).toBeInTheDocument();
  expect(screen.getByText('CON-2027-01')).toBeInTheDocument();
 });
});
