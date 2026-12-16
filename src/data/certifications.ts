export type Certification = {title:string; issuer:string; credential?:string; preview?:string}
export const certifications:Certification[] = [
  {title:'Database Management Systems',issuer:'NPTEL'},
  {title:'Docker Essentials',issuer:'Cognitive Class'},
  {title:'MongoDB Basics',issuer:'MongoDB'},
  {title:'PostgreSQL',issuer:'Cursa'},
]