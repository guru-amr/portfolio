import {Activity,ArrowRight,Bot,FileText,GitCompare,Mail,Printer,ScanLine} from 'lucide-react'
import type {Project} from '../../data/projects'
import {usePointerTilt} from '../../hooks/usePointerTilt'
export default function ProjectPreview({project}:{project:Project}){
  const tilt=usePointerTilt(10)
  const arcade=project.slug==='arcade'
  const radar=project.slug==='api-change-radar'
  const matcher=project.slug==='ai-skill-matcher'
  const label=arcade?'ARCADE / Print desk':radar?'API Change Radar / Monitor':matcher?'n8n / Workflow':'Project / Overview'
  return <figure className={'project-preview '+project.slug} {...tilt}>
    <div className="mock-window"><div className="mock-top"><i/><i/><i/><span>{label}</span></div>
    {arcade?<><div className="mock-body"><div className="mock-sidebar"><Printer size={19}/><div>Print orders</div><div>Pickup queue</div></div><div className="mock-content"><b>Vendor dashboard</b><div className="mock-line"><span>Document</span><span>Status</span></div><div className="mock-line"><span><FileText size={13}/> Lab notes.pdf</span><em>Ready</em></div><div className="mock-line"><span><FileText size={13}/> Assignment.pdf</span><em>Paid</em></div></div></div><div className="mock-phone"><Printer size={17}/><b>New print order</b><span>Upload document</span><span>Continue to payment</span></div></>:radar?<div className="mock-content radar-content"><b><Activity size={18}/> Specification history</b><div className="mock-line"><span>Latest snapshot</span><em>v1.2</em></div><div className="mock-line"><span>Previous snapshot</span><span>v1.1</span></div><div className="mock-line"><span><GitCompare size={15}/> Example change</span><em>+ GET /status</em></div></div>:matcher?<div className="mock-flow">{[{Icon:FileText,name:'Inputs'},{Icon:Bot,name:'Extract'},{Icon:ScanLine,name:'Match'},{Icon:Mail,name:'Report & email'}].map(({Icon,name},index)=><div className="flow-step" key={name}>{index>0&&<ArrowRight className="flow-arrow" size={13}/>}<Icon size={20}/><span>{name}</span></div>)}</div>:<div className="mock-content"><b>{project.category}</b><div className="mock-line"><span>Feature</span><span>Status</span></div>{project.features.slice(0,2).map((feature,index)=><div className="mock-line" key={feature}><span>{feature}</span><em>{index===0?'Ready':'Active'}</em></div>)}</div>}
    </div><figcaption>Illustrative project preview</figcaption>
  </figure>
}
