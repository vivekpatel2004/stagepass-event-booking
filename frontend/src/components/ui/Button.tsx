import type {ButtonHTMLAttributes,ReactNode} from 'react';
import styles from './Button.module.css';
type Props=Omit<ButtonHTMLAttributes<HTMLButtonElement>,'size'>&{variant?:'primary'|'secondary'|'ghost'|'danger';size?:'sm'|'md';children:ReactNode};
export function Button({variant='primary',size='md',type='button',className='',...props}:Props){
 return <button type={type} className={`${styles.button} ${styles[variant]} ${styles[size]} ${className}`} {...props}/>;
}
