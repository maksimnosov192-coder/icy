"use client"
import GlassFolder from "@/components/ui/glass-folder-cards"

export default function GlassFolderCardsDemo({materials=false}:{materials?:boolean}) {
  return (
    <div className="relative flex w-full flex-col items-center justify-center overflow-hidden bg-background px-6 py-16" style={{ minHeight: "100svh" }}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 text-foreground opacity-[0.13]"
        style={{backgroundImage:"radial-gradient(currentColor 1.1px, transparent 1.4px)",backgroundSize:"22px 22px"}} />
      <div className="relative grid grid-cols-1 md:grid-cols-2 gap-x-14 gap-y-10">
        <GlassFolder label="Listening" meta="Аудирование" art="aurora" seed={3} action="none" rewardLessons={!materials}
          files={materials ? [{name:"Числа и даты на слух"}, {name:"Бланк ответов"}] : [{name:"Как распознать отвлекающие варианты",art:"aurora"},{name:"Заполнение пропусков на слух"}]} />
        <GlassFolder label="Reading" meta="Чтение" art="verdant" seed={2} action="none" rewardLessons={!materials} appearDelay={90}
          files={materials ? [{name:"Список синонимов"}, {name:"Типы вопросов"}] : [{name:"Поиск ключевых слов",art:"verdant"},{name:"True, False, Not Given"}]} />
        <GlassFolder label="Writing" meta="Письмо" art="dusk" seed={3} action="none" rewardLessons={!materials} appearDelay={180}
          files={materials ? [{name:"Связки для эссе"}, {name:"Чек-лист самопроверки"}] : [{name:"Структура эссе",art:"dusk"},{name:"Как подкрепить аргумент примером"}]} />
        <GlassFolder label="Speaking" meta="Устная речь" art="ember" tone="dark" seed={2} action="none" rewardLessons={!materials} appearDelay={270}
          files={materials ? [{name:"Карточки с темами"}, {name:"Фразы для сравнения"}] : [{name:"Как развернуть короткий ответ",art:"ember"},{name:"Do you prefer studying alone or with other people?"}]} />
      </div>
    </div>
  )
}
