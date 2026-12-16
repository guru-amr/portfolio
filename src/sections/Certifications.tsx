import {certifications} from '../data/certifications'
import SectionHeading from '../components/SectionHeading'
import CertificateCard from '../components/CertificateCard'
export default function Certifications(){return <div className="certifications"><SectionHeading title="Certifications & Continuous Learning"/><div className="cert-grid">{certifications.map(certificate=><CertificateCard key={certificate.title} certificate={certificate}/>)}</div></div>}