export type Project = {
  slug:string; name:string; title:string; category:string; status:string; description:string; repo:string;
  features:string[]; developing?:string[]; planned?:string[]; stack:string[]; workflow:string[]; details:[string,string][];
}
export const projects:Project[] = [
  {slug:'arcade',name:'ARCADE',title:'ARCADE — Online College Printing Management System',category:'Full Stack Development',status:'Implemented',repo:'arcade',
    description:'A full-stack college printing management application that simplifies how students submit printing orders, complete payments, and collect printed documents through a unique pickup code.',
    features:['Dedicated student interface','Dedicated vendor dashboard','Document submission','Razorpay payment integration','Automated pickup code generation','Order management','Pickup verification'],
    stack:['Java','Spring Boot','React','MySQL','REST API','Razorpay'],
    workflow:['Submit document','Complete payment','Receive pickup code','Vendor verifies pickup'],
    details:[['The problem','Manual printing orders require students and vendors to coordinate document handoff, payment, and collection. ARCADE brings those steps into a shared workflow.'],['Student and vendor workflow','Students submit documents and complete payment through Razorpay. The vendor dashboard supports order management, while a unique pickup code connects the student’s collection to the corresponding order.'],['Application boundaries','React provides dedicated student and vendor interfaces. A Spring Boot REST API handles application workflows, with MySQL providing persistence. Razorpay provides the payment integration.']]},
  {slug:'api-change-radar',name:'API Change Radar',title:'API Change Radar',category:'Backend Engineering',status:'In Development',repo:'API_change_radar',
    description:'A Spring Boot application that monitors third-party OpenAPI specifications, stores version snapshots, and tracks changes across API versions.',
    features:['Scheduled API specification polling','PostgreSQL snapshot storage','API version history','OpenAPI and Swagger specification tracking'],
    developing:['Custom specification comparison engine','Breaking change classification','Non-breaking change classification'],
    planned:['Multi-tenant authentication','Automated email notifications'],
    stack:['Java','Spring Boot','PostgreSQL','REST API','OpenAPI','Swagger'],
    workflow:['Poll specification','Store snapshot','Browse version history','Compare versions (in development)'],
    details:[['Why API changes matter','Changes to a response field or required parameter can affect applications that depend on an API. A history of specifications gives developers a record to inspect when behavior changes.'],['Polling and persistence','A scheduled Spring Boot process retrieves monitored OpenAPI documents. PostgreSQL stores specification snapshots so earlier versions remain available for inspection.'],['Comparison workflow in development','The comparison engine is intended to inspect two snapshots and classify changes by compatibility. Authentication and automated notifications are planned.']]},
  {slug:'ai-skill-matcher',name:'AI Resume-to-Job Skill Matcher',title:'AI Resume-to-Job Skill Matcher',category:'AI Automation',status:'Implemented',repo:'AI-job-fit-analyzer',
    description:'An AI-powered workflow that compares resumes against job descriptions, identifies relevant and missing skills, and generates automated evaluation reports.',
    features:['Resume analysis','Job requirement extraction','Skill matching','Skill gap identification','Automated match scoring','Report generation','Email delivery','Google Sheets integration'],
    stack:['n8n','LLM APIs','Gmail','Google Sheets'],
    workflow:['Resume and job description','Extract requirements','Match skills','Generate report','Deliver email'],
    details:[['Inputs and analysis','The workflow pairs resume content with a target job description. LLM API calls support extracting requirements and mapping resume evidence to relevant skills.'],['Orchestration and delivery','n8n connects the analysis and report generation steps. The output includes matched skills, gaps, and an automated score, with Gmail delivery and Google Sheets integration.']]},
  {slug:'ai-expense-tracker',name:'AI Expense Tracker',title:'AI Expense Tracker for WhatsApp',category:'AI & Automation',status:'Implemented',repo:'AI-Expense-Tracker',
    description:'Send a WhatsApp text or voice note to log an expense in Google Sheets. Ask how much you spent on food this week and get the answer in the same chat.',
    features:['WhatsApp text and voice input','Voice transcription with Gemini','Automatic expense categorization','Google Sheets expense log','WhatsApp confirmations','Spending comparisons by category, location or date'],
    stack:['n8n','WhatsApp','Gemini','OpenRouter','Google Sheets'],
    workflow:['Send a text or voice note','Identify an expense or question','Save or look up expenses','Reply on WhatsApp'],
    details:[['From voice to text','An n8n workflow receives WhatsApp messages. For voice notes, it downloads the audio and uses Gemini to transcribe it before processing the message.'],['Logging a purchase','For a message like “Spent ₹250 on lunch today”, the AI agent extracts the amount, category, date and any location provided. The workflow saves the entry in Google Sheets and sends a confirmation.'],['Checking spending','When someone asks a question, a second agent reads the saved expenses. It can total spending by category or location and compare time periods in a WhatsApp reply.']]},
  {slug:'smart-resource-allocation',name:'Smart Resource Allocation System',title:'Smart Resource Allocation System',category:'Backend Engineering',status:'Implemented',repo:'SmartResourceAllocation',
    description:'A resource allocation system that combines Banker\'s algorithm for deadlock avoidance with an ML prediction service to forecast resource usage and support safer allocation decisions.',
    features:['Banker\'s algorithm safety checks','Linear-regression usage prediction','REST API for resource requests','Persistent allocation logging','Dockerized services','Fallback predictor when the ML service is offline'],
    stack:['Node.js','Express','Python','Flask','Scikit-Learn','MySQL','Docker','REST API'],
    workflow:['Submit a resource request','Run the safety check','Predict upcoming usage','Approve or queue the allocation','Log the resulting state'],
    details:[['Allocation safety','The system applies the Banker\'s algorithm to determine whether a resource request leaves the system in a safe state, helping avoid deadlocks when multiple processes compete for limited resources.'],['Prediction layer','A Python Flask service uses a linear-regression model to forecast resource usage from historical request data. If that service is unavailable, a JavaScript fallback keeps the allocation flow working.'],['Service architecture','A Node.js and Express backend exposes REST endpoints and stores request and allocation state in MySQL. Docker Compose runs the application and ML services together, with a JavaScript front end for submitting requests and inspecting state.']]}
]
