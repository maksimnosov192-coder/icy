import IcySkins from './IcySkins'
import {BookOpen, Headphones, PenLine, Mic, Languages, Gamepad2, ChevronRight, CalendarDays, ChartNoAxesColumn, Bot} from 'lucide-react'
import {useContext} from 'react'
import {Lang,useText} from './language'
import {type IcyProfile} from './profile'
import './new-home.css'

export default function NewHome({navigate,profile}:{navigate:(n:number,skill?:string)=>void;profile:IcyProfile}){
 const lang=useContext(Lang),t=useText()
 const l=(ru:string,en:string,kk:string)=>[ru,en,kk][lang]
 const guest=profile.id==='anonymous'
 const skills=[{name:'Reading',icon:BookOpen,color:'#137C74'},{name:'Listening',icon:Headphones,color:'#C72E42'},{name:'Writing',icon:PenLine,color:'#4A8B0A'},{name:'Speaking',icon:Mic,color:'#A86B00'}]
 return <main className="desk new-home release-home">
  <IcySkins/>
  <section className="nh-release-hero">
   <small>ICY · IELTS</small>
   <h1>{guest?l('Привет!','Welcome!','Сәлем!'):l('Привет, ','Hello, ','Сәлем, ')+profile.name}</h1>
   <p>{l('Готов к подготовке? Выбери раздел и начни практиковаться.','Ready to prepare? Pick a section and start practising.','Дайынсың ба? Бөлімді таңдап, жаттығуды баста.')}</p>
   <button onClick={()=>navigate(3)}>{l('Перейти к тестам','Go to tests','Тесттерге өту')} <ChevronRight size={19}/></button>
   <span className="nh-release-note">{l('Демо-версия · данные сохраняются в этом браузере','Demo · data is saved in this browser','Демо · деректер осы браузерде сақталады')}</span>
  </section>
  <section className="nh-release-practice"><h2>{l('Практика IELTS','IELTS practice','IELTS жаттығуы')}</h2><div className="nh-release-skills">{skills.map(({name,icon:Icon,color})=><button key={name} onClick={()=>navigate(3,name)}><span style={{color}}><Icon size={22}/></span><b>{name}</b><ChevronRight size={17}/></button>)}</div></section>
  <section className="nh-release-more"><h2>{l('Тренируйся каждый день','Practise every day','Күн сайын жаттық')}</h2><button onClick={()=>navigate(5)}><Languages size={22}/><span><b>{t('Словарь')}</b><small>{l('Добавляй и повторяй слова','Save and revise words','Сөздерді сақта және қайтала')}</small></span><ChevronRight size={17}/></button><button disabled aria-disabled="true" className="nh-release-disabled"><Gamepad2 size={22}/><span><b>{t('Игры')}</b><small>{t('Скоро')}</small></span></button></section>
  <section className="nh-release-soon" aria-label={t('Скоро')}><span>{t('Скоро')}</span>{[{label:l('Прогресс','Progress','Үлгерім'),Icon:ChartNoAxesColumn},{label:l('Календарь','Calendar','Күнтізбе'),Icon:CalendarDays},{label:l('План подготовки','Study plan','Дайындық жоспары'),Icon:BookOpen},{label:'ICY AI',Icon:Bot}].map(({label,Icon})=><small key={label}><Icon size={16}/>{label}</small>)}</section>
 </main>
}
