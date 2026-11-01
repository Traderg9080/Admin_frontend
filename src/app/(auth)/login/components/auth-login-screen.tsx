'use client';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {useForm} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import {z} from 'zod';
import {toast} from 'sonner';
import {ArrowRight,Eye,EyeOff,LockKeyhole,ShieldCheck,TrendingUp,Bitcoin,ChartNoAxesCombined} from 'lucide-react';
import {useState} from 'react';
import {authService} from '@/services/api/auth.service';
import {MarketBackdrop} from './market-backdrop';
import styles from './login.module.css';

const schema=z.object({email:z.email('Enter a valid email address'),password:z.string().min(8,'Password must contain at least 8 characters')});
type Fields=z.infer<typeof schema>;

export default function Login(){
 const router=useRouter();
 const [visible,setVisible]=useState(false);
 const {register,handleSubmit,formState:{errors,isSubmitting}}=useForm<Fields>({resolver:zodResolver(schema)});
 const submit=handleSubmit(async values=>{
  try{await authService.login(values);toast.success('Welcome back');router.replace('/dashboard');router.refresh();}
  catch(e){toast.error(authService.errorMessage(e));}
 });
 return <main className={styles.page}>
  <MarketBackdrop/>
  <div className={styles.layout}>
   <section className={styles.intro} aria-label="Trader World AI platform introduction">
    <div className={styles.wordmark}><span className={styles.mark}><TrendingUp size={21}/></span>TRADER WORLD AI</div>
    <p className={styles.eyebrow}>Professional trading intelligence</p>
    <h1 className={styles.title}>Your trading<br/><span className={styles.titleAccent}>command center.</span></h1>
    <p className={styles.description}>Manage market intelligence, AI services, trading accounts and platform operations from one secure workspace.</p>
    <div className={styles.features}><span className={styles.feature}><Bitcoin size={14}/> Crypto markets</span><span className={styles.feature}><ChartNoAxesCombined size={14}/> Forex analytics</span><span className={styles.feature}><ShieldCheck size={14}/> Admin access</span></div>
   </section>
   <section className={styles.card} aria-label="Administrator sign in">
    <div className={styles.cardContents}>
     <div className={styles.cardBrand}><div className={styles.cardBrandName}>TW<span>AI</span></div><span className={styles.secureTag}><ShieldCheck size={13}/> SECURE ADMIN</span></div>
     <h2 className={styles.cardTitle}>Welcome back</h2>
     <p className={styles.cardNote}>Sign in to your Trader World AI administration dashboard.</p>
     <form className={styles.form} noValidate onSubmit={submit}>
      <label className={styles.label}>Email address
       <input className={styles.input} type="email" autoComplete="username" autoCapitalize="none" placeholder="admin@example.com" {...register('email')} aria-invalid={Boolean(errors.email)}/>
       {errors.email&&<span role="alert" className={styles.error}>{errors.email.message}</span>}
      </label>
      <label className={styles.label}>Password
       <span className={styles.inputWrap}>
        <input className={`${styles.input} ${styles.withIcon}`} type={visible?'text':'password'} autoComplete="current-password" placeholder="Enter your password" {...register('password')} aria-invalid={Boolean(errors.password)}/>
        <button className={styles.eye} type="button" onClick={()=>setVisible(v=>!v)} aria-label={visible?'Hide password':'Show password'}>{visible?<EyeOff size={18}/>:<Eye size={18}/>}</button>
       </span>
       {errors.password&&<span role="alert" className={styles.error}>{errors.password.message}</span>}
      </label>
      <div className={styles.forgot}><Link href="/forgot-password">Forgot password?</Link></div>
      <button className={styles.submit} disabled={isSubmitting} type="submit">{isSubmitting?'Signing in…':<>Sign in to dashboard <ArrowRight size={18}/></>}</button>
     </form>
     <div className={styles.foot}><LockKeyhole size={16} className="shrink-0 mt-0.5"/> Administrator accounts are managed by your organization. Access is restricted to authorized personnel.</div>
     {process.env.NEXT_PUBLIC_USE_MOCK_API==='true'&&<div className={styles.demo}>Demo preview: enter any valid email and a password of 8 or more characters. Real authentication requires your backend.</div>}
    </div>
   </section>
  </div>
 </main>;
}
