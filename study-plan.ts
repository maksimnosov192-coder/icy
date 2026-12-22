export const skills=["Listening","Reading","Writing","Speaking"]
export const mins=[15,20,25,10]
export const topics=[
 ["Числа и даты на слух","Numbers and dates","Сандар мен күндер"],
 ["Найди ключевые слова","Find keywords","Тірек сөздерді тап"],
 ["Напиши введение к эссе","Write an essay introduction","Эссеге кіріспе жаз"],
 ["Расскажи об учёбе","Talk about your studies","Оқуың туралы айт"],
 ["Заполни пропуски на слух","Listen and fill the gaps","Тыңдап, бос орындарды толтыр"],
 ["Подбери заголовки","Match headings","Тақырыптарды сәйкестендір"],
 ["Опиши график","Describe a chart","Графикті сипатта"],
 ["Опиши любимое место","Describe a favourite place","Сүйікті жеріңді сипатта"]
]
export const stamp=(d:Date)=>Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000
export const now=new Date()
export const today=stamp(now)
export const fromDay=(n:number)=>new Date(n*86400000+43200000)
export const plan=(n:number)=>[0,1,2].map(i=>(n+2*i+Math.floor(i/2)+1)%8)
export type Log=Record<string,boolean>
export const storage="isee-practice-v1"
export function initial():Log{
  try{const raw=localStorage.getItem(storage);if(raw)return JSON.parse(raw)}catch{}
  const data:Log={}
  for(const ago of [0,1,2,4,5,7,9,11,12,15,17]){
    plan(today-ago).slice(0,ago===0?1:ago%2?3:2).forEach(k=>data[(today-ago)+":"+k]=true)
  }
  return data
}