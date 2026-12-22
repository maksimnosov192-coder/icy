import {createContext,useContext,useState,useEffect} from "react"
import {flushSync} from "react-dom"
import {Globe,Sun,Moon,Bell,UserRound} from "lucide-react"
const words:Record<string,string[]>={
 "База знаний":["Knowledge base","Білім қоры"],
 "Награда получена":["Reward claimed","Сыйлық алынды"],"Отметить демоурок":["Mark demo lesson complete","Демосабақты белгілеу"],
 "Тёмная":["Dark","Қараңғы"],"Светлая":["Light","Жарық"],"Уведомления":["Notifications","Хабарландырулар"],
 "Новых уведомлений нет":["No new notifications","Жаңа хабарландырулар жоқ"],
 "Демо-профиль":["Demo profile","Демо-профиль"],
 "Развернуть меню":["Expand menu","Мәзірді кеңейту"],"Свернуть меню":["Collapse menu","Мәзірді жинау"],
 "Меню":["Menu","Мәзір"],"Главная":["Home","Басты бет"],"Тесты":["Tests","Тесттер"],"Статистика":["Statistics","Статистика"],"Словарь":["Vocabulary","Сөздік"],"Прокачка":["Practice","Жаттығу"],"Личный кабинет":["My account","Жеке кабинет"],"Скоро":["Soon","Жақында"],
 "Игры":["Games","Ойындар"],"Материалы":["Materials","Материалдар"],"Уроки":["Lessons","Сабақтар"],
 "Домой":["Home","Басты бет"],"Разделы":["Sections","Бөлімдер"],"Язык":["Language","Тіл"],
 "Подготовка к IELTS с Аружан":["IELTS prep with Aruzhan","Аружанмен бірге IELTS-ке дайындық"],
 "Аудирование":["Listening skills","Тыңдалым"],"Чтение":["Reading skills","Оқылым"],"Письмо":["Writing skills","Жазылым"],"Устная речь":["Speaking skills","Айтылым"],
 "Собери слово":["Word scramble","Сөз құра"],"Найди пару":["Match pairs","Жұбын тап"],"На слух":["Listen up","Тыңдап тап"],"Блиц":["Quick quiz","Жедел сұрақтар"],
 "Числа и даты на слух":["Listening for numbers and dates","Сандар мен күндерді тыңдап тану"],
 "Бланк ответов":["Answer sheet","Жауап парағы"],"Список синонимов":["Synonym list","Синонимдер тізімі"],
 "Типы вопросов":["Question types","Сұрақ түрлері"],"Связки для эссе":["Linking words for essays","Эссеге арналған байланыстырушы сөздер"],
 "Чек-лист самопроверки":["Self-review checklist","Өзін-өзі тексеру тізімі"],"Карточки с темами":["Topic cards","Тақырыптық карточкалар"],
 "Фразы для сравнения":["Comparison phrases","Салыстыруға арналған тіркестер"],
 "Как распознать отвлекающие варианты":["Spotting distractors","Шатастыратын жауаптарды қалай тануға болады"],
 "Заполнение пропусков на слух":["Listening gap fill","Тыңдап, бос орындарды толтыру"],
 "Поиск ключевых слов":["Finding keywords","Тірек сөздерді табу"],"Структура эссе":["Essay structure","Эссе құрылымы"],
 "Как подкрепить аргумент примером":["Supporting an argument with an example","Пікірді мысалмен дәлелдеу"],
 "Как развернуть короткий ответ":["Expanding a short answer","Қысқа жауапты толықтыру"],
 "Закрыть":["Close","Жабу"],"Открыть":["Open","Ашу"]
}
const languages=["ru","en","kk"]
export const Lang=createContext(0)
export function useText(){
  const i=useContext(Lang)
  return (s:string)=>words[s]?.[i-1]??s
}
export function LanguageProvider({children}:{children:React.ReactNode}){
  const [i,set]=useState(()=>{
    try{return Math.max(0,languages.indexOf(localStorage.getItem("berg-lang")??"ru"))}catch{return 0}
  })
  useEffect(()=>{
    document.documentElement.lang=languages[i]
    try{localStorage.setItem("berg-lang",languages[i])}catch{}
  },[i])
  return <Lang.Provider value={i}>
    {children}
    <Tools language={i} setLanguage={set}/>
  </Lang.Provider>
}

function Tools({language,setLanguage}:{language:number;setLanguage:(i:number)=>void}){
 const t=useText()
 const [dark,setDark]=useState(()=>{
   try{return localStorage.getItem("isee-theme")==="dark"}catch{return false}
 })
 useEffect(()=>{
   document.documentElement.dataset.theme=dark?"dark":"light"
   try{localStorage.setItem("isee-theme",dark?"dark":"light")}catch{}
 },[dark])
 function toggleTheme(event:React.MouseEvent<HTMLButtonElement>){
   const root=document.documentElement
   if(!document.startViewTransition||matchMedia("(prefers-reduced-motion: reduce)").matches){
     setDark(value=>!value)
     return
   }
   if(root.hasAttribute("data-theme-transition"))return
   const rect=event.currentTarget.getBoundingClientRect()
   const x=rect.left+rect.width/2,y=rect.top+rect.height/2
   root.style.setProperty("--theme-x",x+"px")
   root.style.setProperty("--theme-y",y+"px")
   root.style.setProperty("--theme-radius",Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y))+"px")
   root.setAttribute("data-theme-transition","")
   const transition=document.startViewTransition(()=>{
     flushSync(()=>setDark(!dark))
     root.dataset.theme=dark?"light":"dark"
   })
   void transition.finished.catch(()=>{}).finally(()=>root.removeAttribute("data-theme-transition"))
 }
 return <div className="utilities">
   <button className="theme-slide" role="switch" aria-label={t("Тёмная")} aria-checked={dark} onClick={toggleTheme}>
     <span><Moon/></span>
     <span><Sun/></span>
   </button>
   <button className="language-trigger" aria-label={t("Язык")+": "+["Русский","English","Қазақша"][language]} popoverTarget="site-languages"><Globe aria-hidden="true"/><span>{["RU","EN","ҚАЗ"][language]}</span></button>
   <button aria-label={t("Уведомления")} popoverTarget="alerts"><Bell/></button>
   <button aria-label={t("Личный кабинет")} popoverTarget="profile"><UserRound/></button>
   <section id="site-languages" popover="auto" aria-label={t("Язык")}>
     {["Русский","English","Қазақша"].map((name,i)=><button key={name} lang={languages[i]} aria-pressed={language===i} onClick={event=>{
       setLanguage(i)
       event.currentTarget.closest("section")?.hidePopover()
     }}>{name}</button>)}
   </section>
   <section id="alerts" popover="auto"><b>{t("Уведомления")}</b><p>{t("Новых уведомлений нет")}</p></section>
   <section id="profile" popover="auto"><b>{t("Личный кабинет")}</b><p>{t("Демо-профиль")}</p></section>
 </div>
}
