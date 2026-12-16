import {useState} from 'react'
import {ArrowUpRight,Copy,Mail,MapPin,Phone} from 'lucide-react'
import {profile} from '../data/profile'
import SectionHeading from '../components/SectionHeading'
import Button from '../components/Button'
import Socials from '../components/Socials'
export default function Contact(){
  const [feedback,setFeedback]=useState('')
  async function copyEmail(){
    try{await navigator.clipboard.writeText(profile.email);setFeedback('Email address copied.')}
    catch{setFeedback('Copy unavailable. Select the email address to copy it manually.')}
  }
  return <section id="contact" className="contact section"><img src="/images/contact.webp" loading="lazy" alt="" className="contact-art"/><div className="wrap contact-inner"><SectionHeading title="Let’s Build Something Together." description={profile.contact}/><div className="contact-info"><a href={'mailto:'+profile.email}><Mail size={17}/>{profile.email}</a><span><MapPin size={17}/>{profile.location}</span>{profile.phone&&<a href={'tel:'+profile.phone.replace(/\s/g,'')}><Phone size={17}/>{profile.phone}</a>}</div><div className="actions"><Button href={'mailto:'+profile.email}>Send Email <ArrowUpRight size={16}/></Button><Button href={profile.linkedin} variant="secondary">Connect on LinkedIn <ArrowUpRight size={16}/></Button><Button onClick={copyEmail} variant="secondary"><Copy size={16}/> Copy Email Address</Button></div><p className="copy-status" role="status">{feedback}</p><Socials/></div></section>
}
