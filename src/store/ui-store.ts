import {create} from 'zustand';
type UIState={collapsed:boolean;setCollapsed:(v:boolean)=>void;mobileOpen:boolean;setMobileOpen:(v:boolean)=>void;viewMode:'desktop'|'tablet';setViewMode:(v:'desktop'|'tablet')=>void};
export const useUIStore=create<UIState>(set=>({collapsed:false,setCollapsed:v=>set({collapsed:v}),mobileOpen:false,setMobileOpen:v=>set({mobileOpen:v}),viewMode:'desktop',setViewMode:v=>set({viewMode:v})}));
