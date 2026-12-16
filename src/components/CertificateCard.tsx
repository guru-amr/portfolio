import {Award,ArrowUpRight} from 'lucide-react'
import type {Certification} from '../data/certifications'
import {Reveal} from './SectionHeading'
export default function CertificateCard({certificate}:{certificate:Certification}){return <Reveal className="panel cert-card">{certificate.preview&&<img src={certificate.preview} loading="lazy" alt={certificate.title+' certificate'}/>}<Award size={24}/><h3>{certificate.title}</h3><p>{certificate.issuer}</p>{certificate.credential&&<a href={certificate.credential}>View Credential <ArrowUpRight size={15}/></a>}</Reveal>}