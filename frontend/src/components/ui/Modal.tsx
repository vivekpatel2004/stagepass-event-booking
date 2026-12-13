import {useEffect,useId,useRef} from 'react';
import type {ReactNode} from 'react';
import {X} from 'lucide-react';
import styles from './Modal.module.css';
export function Modal({title,onClose,children}:{title:string;onClose:()=>void;children:ReactNode}){
 const titleId=useId(),dialogRef=useRef<HTMLElementTagNameMap['section']>(null),closeRef=useRef(onClose);
 useEffect(()=>{closeRef.current=onClose;},[onClose]);
 useEffect(()=>{
  const previous=document.activeElement as HTMLElement|null;
  dialogRef.current?.focus();
  const onKeyDown=(event:KeyboardEvent)=>{if(event.key==='Escape')closeRef.current();};
  document.addEventListener('keydown',onKeyDown);
  return()=>{document.removeEventListener('keydown',onKeyDown);previous?.focus?.();};
 },[]);
 return <div className={styles.backdrop} role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)onClose();}}>
  <section ref={dialogRef} tabIndex={-1} className={styles.modal} role="dialog" aria-modal="true" aria-labelledby={titleId}>
   <header><h2 id={titleId}>{title}</h2><button type="button" onClick={onClose} aria-label="Close dialog"><X size={19}/></button></header>{children}
  </section>
 </div>;
}
