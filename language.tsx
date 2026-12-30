import {releaseWords} from './release-i18n'
import {createContext,useContext,useState,useEffect} from "react"
import {flushSync} from "react-dom"
import {Globe,Sun,Moon,Bell,UserRound,Settings} from "lucide-react"
const words:Record<string,string[]>={
 "Назад":["Back","Артқа"],
 "Настройки":["Settings","Баптаулар"],"Язык интерфейса":["Interface language","Интерфейс тілі"],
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
export const LanguageControl=createContext({language:0,setLanguage:(_i:number)=>{}})
export const Lang=createContext(0)
export function useText(){
  const i=useContext(Lang)
  return (s:string)=>(releaseWords[s]??words[s])?.[i-1]??s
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
    <LanguageControl.Provider value={{language:i,setLanguage:set}}>{children}</LanguageControl.Provider>
  </Lang.Provider>
}

export function NavigationSettings({onSettings,active}:{onSettings:()=>void;active:boolean}){
 const {language,setLanguage}=useContext(LanguageControl)
 const t=useText()
 useEffect(()=>{
   document.documentElement.dataset.theme="light"
   try{localStorage.setItem("isee-theme","light")}catch{}
 },[])
 return <div className="rail-settings">
   <button className="rail-settings-trigger" aria-current={active?"page":undefined} aria-label={t("Настройки")} onClick={onSettings}><span className="disc"><Settings size={20}/></span><span className="item-name">{t("Настройки")}</span></button>
 </div>
}
export function SettingsPage({onBack}:{onBack:()=>void}){
 const t=useText(),{language,setLanguage}=useContext(LanguageControl)
 return <main className="desk settings-page"><button className="icy-pill" onClick={onBack}>← {t("Назад")}</button><h1>{t("Настройки")}</h1><section className="settings-panel"><h2>{t("Язык интерфейса")}</h2><div className="settings-languages">{["Русский","English","Қазақша"].map((name,i)=><button key={name} lang={languages[i]} aria-pressed={language===i} onClick={()=>setLanguage(i)}>{name}<span aria-hidden="true">{language===i?"✓":""}</span></button>)}</div></section></main>
}
