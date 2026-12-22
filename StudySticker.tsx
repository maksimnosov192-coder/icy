import type {LucideIcon} from "lucide-react"

export default function StudySticker({icon:Icon}:{icon:LucideIcon}){
 return <span className="study-sticker" aria-hidden="true">
  <i/><Icon size={23} strokeWidth={1.65}/><i/>
 </span>
}
