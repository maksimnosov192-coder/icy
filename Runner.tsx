import SpeakRacing from './SpeakRacing'
import Dictation from './Dictation'
import {useContext,useState} from 'react'

import {Lang} from './language'
import './runner.css'
export default function Runner(){
 const lang=useContext(Lang)
 const [racing,setRacing]=useState(()=>new URLSearchParams(location.search).get('game')==='speak-racing')
 if(racing)return <SpeakRacing back={()=>setRacing(false)}/>
 return <Dictation lang={lang} onRace={()=>setRacing(true)}/>
}
