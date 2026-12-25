import SpeakRacing from './SpeakRacing'
import racingArt from './racing-banner-art.json'
import {useContext,useState} from 'react'
import {Play} from 'lucide-react'
import {Lang} from './language'
import './runner.css'
export default function Runner(){
 const lang=useContext(Lang),words=(...labels:string[])=>labels[lang]
 const [racing,setRacing]=useState(()=>new URLSearchParams(location.search).get('game')==='speak-racing')
 if(racing)return <SpeakRacing back={()=>setRacing(false)}/>
 return <main className="desk runner-library"><header className="game-library-heading"><h1>{words('Игры','Games','Ойындар')}</h1></header><div className="runner-catalog"><article className="racing-catalog-card"><div className="racing-banner-copy"><h2>Speak Racing</h2><p>{words('Говори на английском\nи обгоняй соперников.','Speak English\nand race past your rivals.','Ағылшынша сөйлеп,\nқарсыластарыңды басып оз.')}</p><button onClick={()=>setRacing(true)}><Play fill="currentColor"/>{words('Играть','Play','Ойнау')}</button></div><img className="racing-banner-art" src={racingArt.image} alt="Айси в гоночном шлеме за рулём синего карта"/></article></div></main>
}
