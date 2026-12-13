import {Search,SlidersHorizontal,RotateCcw} from 'lucide-react';
import type {EventFilters as Filters,EventCategory} from '../../../types/api';
import {Button} from '../../../components/ui/Button';
import styles from './EventFilters.module.css';
const categories:Array<EventCategory|'All'>=['All','Concert','Conference','Sports','Theatre','Other'];
export function EventFilters({value,onChange}:{value:Filters;onChange:(next:Filters)=>void}){
 const set=<K extends keyof Filters>(key:K,val:Filters[K])=>onChange({...value,[key]:val,page:1});
 const reset=()=>onChange({page:1,limit:12});
 return <section className={styles.filters} aria-label="Event filters">
  <div className={styles.search}><Search size={18}/><input value={value.q||''} onChange={e=>set('q',e.target.value)} placeholder="Search events, venues or event code..." aria-label="Search events"/></div>
  <div className={styles.categories}>{categories.map(c=><button key={c} className={((value.category||'All')===c)?styles.selected:styles.chip} onClick={()=>set('category',c)}>{c}</button>)}</div>
  <details className={styles.advanced}><summary><SlidersHorizontal size={15}/> Date & price filters</summary><div className={styles.advancedGrid}>
   <label>From<input type="date" value={value.dateFrom||''} onChange={e=>set('dateFrom',e.target.value)}/></label>
   <label>To<input type="date" value={value.dateTo||''} onChange={e=>set('dateTo',e.target.value)}/></label>
   <label>Minimum price<input type="number" min="0" placeholder="₹ Min" value={value.minPrice??''} onChange={e=>set('minPrice',e.target.value)}/></label>
   <label>Maximum price<input type="number" min="0" placeholder="₹ Max" value={value.maxPrice??''} onChange={e=>set('maxPrice',e.target.value)}/></label>
   <Button variant="ghost" size="sm" onClick={reset}><RotateCcw size={14}/> Reset filters</Button>
  </div></details>
 </section>;
}
