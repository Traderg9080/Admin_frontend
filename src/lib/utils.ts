import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
export function cn(...inputs:ClassValue[]){return twMerge(clsx(inputs));}
export function titleCase(value:string){return value.split('-').map(x=>x.charAt(0).toUpperCase()+x.slice(1)).join(' ')}
