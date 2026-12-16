export const profile = {
  name:'Gururajasekar P', displayName:'Gururajasekar',
  title:'Software Developer', location:'Chennai, India',
  email:'gururajasekar25@gmail.com', phone:import.meta.env.VITE_PUBLIC_PHONE?.trim() || '+91 9360203091',
  github:'https://github.com/guru-amr', githubUsername:'guru-amr',
  linkedin:'https://www.linkedin.com/in/gururajasekar/',
  college:'Rajalakshmi Institute of Technology', year:'third-year', cgpa:'8.34', semester:4,
  introduction:'I build backend applications, REST APIs, and automation workflows that solve practical problems using Java, Spring Boot, databases, and modern web technologies.',
  about:[
    'I enjoy understanding how software works behind the scenes, from designing REST APIs and managing databases to building complete applications that solve practical problems.',
    'My primary interests are Java backend development, Spring Boot, database management, and workflow automation. Through academic projects and hackathons, I’ve gained hands-on experience building applications and collaborating with development teams.'
  ],
  contact:'I’m interested in software development , backend engineering, and collaborative projects. Feel free to reach out.',
  award:{name:'Dandelion 2026 Hackathon',host:'Madha Engineering College',description:'Secured first place at the Dandelion 2026 Hackathon hosted by Madha Engineering College.'}
}
export const navigation = [['home','Home'],['about','About'],['experience','Experience'],['skills','Skills'],['projects','Projects'],['achievements','Achievements'],['education','Education'],['contact','Contact']]
export const hasResume = import.meta.env.VITE_RESUME_AVAILABLE === 'true'
