export type Project = {
  number: string
  name: string
  category: string
  description: string
  stack: string[]
  accent: string
  visual: 'sealed' | 'shortlist' | 'dairy' | 'nexora'
  previewUrl?: string
  githubUrl?: string
}

export const navigation = [
  { label: 'About', href: '#about' },
  { label: 'Work', href: '#projects' },
  { label: 'Expertise', href: '#expertise' },
  { label: 'Experience', href: '#experience' },
  { label: 'Education', href: '#education' },
  { label: 'Nexora', href: '#nexora' },
  { label: 'Achievements', href: '#achievements' },
  { label: 'Testimonials', href: '#testimonials' },
  { label: 'Contact', href: '#contact' },
]

export const projects: Project[] = [
  { number: '01', name: 'Sealed', category: 'PRODUCT · PRIVACY', description: 'A time-locked messaging experience, built around the idea that some words are better delivered later.', stack: ['Product design', 'Application development'], accent: 'blue', visual: 'sealed' },
  { number: '02', name: 'Shortlist', category: 'EDTECH · SCREENING', description: 'A focused screening platform to help incubation teams review applications with more clarity.', stack: ['Web development', 'Workflow design'], accent: 'ink', visual: 'shortlist' },
  { number: '03', name: 'Alfalah Dairy Farms', category: 'OPERATIONS · FARM TECH', description: 'A practical dairy management platform for bringing everyday farm operations into one place.', stack: ['Product development', 'Web application'], accent: 'sky', visual: 'dairy' },
  { number: '04', name: 'Nexora Agency', category: 'STUDIO · DIGITAL PRODUCTS', description: 'An independent digital studio helping ambitious ideas find their shape on the web.', stack: ['Brand & web', 'AI automation'], accent: 'blue', visual: 'nexora' },
]

export const expertise = [
  { index: '01', title: 'Software development', detail: 'Thoughtful, reliable products that make complicated things easier to use.' },
  { index: '02', title: 'AI-powered solutions', detail: 'Useful AI integrations and automations, designed around real workflows.' },
  { index: '03', title: 'Web design & UX', detail: 'Clear, considered interfaces with personality in the details.' },
  { index: '04', title: 'Digital products', detail: 'From the first useful question to a shipped and evolving product.' },
]

export const skills = ['React', 'TypeScript', 'JavaScript', 'Product thinking', 'UI / UX design', 'AI workflows', 'Web development', 'Automation']

export const experience = [
  { date: 'NOW', title: 'Founder', organization: 'Nexora Agency', note: 'Building a digital studio and working on useful products.' },
  { date: 'IN PROGRESS', title: 'Software Engineering student', organization: 'University of Engineering & Technology, Peshawar', note: 'B.Sc. Software Engineering.' },
]

export const services = ['AI Web Development', 'Website Design', 'UI / UX Design', 'E-commerce Development', 'Landing Pages', 'AI Automation']

export const placeholders = {
  experience: 'Add verified roles, dates and responsibilities here.',
  achievements: 'Add a real milestone, award or result when you are ready.',
  testimonials: 'A space for a real client or collaborator note.',
  contact: 'Add your preferred email address and social links here.',
}

export const contactDetails = {
  email: 'asim896713@gmail.com',
  linkedinUrl: '',
  githubUrl: '',
}
