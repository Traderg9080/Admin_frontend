import {Bitcoin,CandlestickChart,ChartNoAxesCombined,Coins,Globe2,TrendingUp} from 'lucide-react';
import styles from './login.module.css';

const bars=[
 {x:34,y:73,h:27,up:true},{x:66,y:63,h:39,up:true},{x:98,y:84,h:31,up:false},
 {x:130,y:52,h:43,up:true},{x:162,y:57,h:36,up:false},{x:194,y:39,h:48,up:true},
 {x:226,y:33,h:35,up:true},{x:258,y:49,h:43,up:false},{x:290,y:18,h:50,up:true},
 {x:322,y:28,h:37,up:false},{x:354,y:13,h:39,up:true},{x:386,y:19,h:47,up:true}
];

export function MarketBackdrop(){
 return <div className={styles.scene} aria-hidden="true">
  <div className={styles.orbOne}/><div className={styles.orbTwo}/><div className={styles.orbThree}/>
  <div className={styles.grid}/>
  <div className={styles.coinLeft}><Bitcoin size={30} strokeWidth={1.6}/></div>
  <div className={styles.coinRight}><Coins size={28} strokeWidth={1.5}/></div>
  <div className={styles.iconForex}><Globe2 size={26}/></div>
  <div className={styles.chartPlate}>
   <div className={styles.chartCaption}><CandlestickChart size={16}/> MARKET SIGNALS <span>FOREX / CRYPTO</span></div>
   <svg viewBox="0 0 440 150" preserveAspectRatio="none" className={styles.chart} role="img" aria-label="Decorative trading chart">
    <defs><linearGradient id="goldLine" x1="0" y1="0" x2="1" y2="0"><stop stopColor="#8c794f"/><stop offset="1" stopColor="#f7d996"/></linearGradient></defs>
    {bars.map((b,i)=><g key={i} stroke={b.up?'#d4bb7e':'#79908c'} strokeWidth="2"><line x1={b.x+5} x2={b.x+5} y1={b.y-10} y2={b.y+b.h+9}/><rect x={b.x} y={b.y} width="10" height={b.h} rx="2" fill={b.up?'#d5b97a':'#68827d'} stroke="none"/></g>)}
    <path d="M 13 111 C 58 95 75 118 113 92 S 174 94 215 65 S 289 85 325 35 S 376 54 427 12" fill="none" stroke="url(#goldLine)" strokeWidth="2.5" opacity=".88"/>
   </svg>
  </div>
  <div className={styles.floatingAsset}><Bitcoin size={18}/> BTC <span>MARKET</span></div>
  <div className={styles.floatingForex}><ChartNoAxesCombined size={17}/> EUR / USD <TrendingUp size={15}/></div>
 </div>;
}
