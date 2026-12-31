import type { SiteContent } from './models';

export const siteContent: SiteContent = {
  id: 'site',
  title: 'Interactive Portfolio',
  description: 'Portafolio interactivo personal.',
  profile: {
    id: 'profile',
    displayName: 'Mario Guerrero',
    professionalTitle: 'Frontend Developer',
    interests: [
      'Desarrollo de software',
      'Inteligencia artificial',
      'Retrieval-Augmented Generation (RAG)',
    ],
    summary:
      'Estudiante de Ingeniería de Sistemas en la Universidad Santiago de Cali, con interés en desarrollo de software, inteligencia artificial y Retrieval-Augmented Generation (RAG).',
  },
  skills: [
    {
      id: 'skill-software-development',
      name: 'Desarrollo de software',
      category: 'Fundamentos',
    },
    {
      id: 'skill-artificial-intelligence',
      name: 'Inteligencia artificial',
      category: 'Inteligencia artificial',
    },
    {
      id: 'skill-rag',
      name: 'Retrieval-Augmented Generation (RAG)',
      category: 'Inteligencia artificial',
    },
    { id: 'skill-python', name: 'Python', category: 'Lenguajes y marcado' },
    { id: 'skill-java', name: 'Java', category: 'Lenguajes y marcado' },
    { id: 'skill-csharp', name: 'C#', category: 'Lenguajes y marcado' },
    { id: 'skill-c', name: 'C', category: 'Lenguajes y marcado' },
    { id: 'skill-html', name: 'HTML', category: 'Lenguajes y marcado' },
    { id: 'skill-css', name: 'CSS', category: 'Lenguajes y marcado' },
    { id: 'skill-javascript', name: 'JavaScript', category: 'Lenguajes y marcado' },
    { id: 'skill-vue', name: 'Vue', category: 'Frameworks y herramientas' },
    { id: 'skill-axios', name: 'Axios', category: 'Frameworks y herramientas' },
    { id: 'skill-node', name: 'Node.js', category: 'Frameworks y herramientas' },
    { id: 'skill-express', name: 'Express', category: 'Frameworks y herramientas' },
    { id: 'skill-pinia', name: 'Pinia', category: 'Frameworks y herramientas' },
    { id: 'skill-tailwind', name: 'Tailwind CSS', category: 'Frameworks y herramientas' },
    { id: 'skill-postgresql', name: 'PostgreSQL', category: 'Datos y persistencia' },
    { id: 'skill-sql', name: 'SQL', category: 'Datos y persistencia' },
    { id: 'skill-chromadb', name: 'ChromaDB', category: 'Inteligencia artificial' },
    { id: 'skill-pdfkit', name: 'PDFKit', category: 'Frameworks y herramientas' },
  ],
  projects: [
    {
      id: 'project-rag-modelo-espanol',
      name: 'RAG modelo en español',
      summary:
        'Aplicación que utiliza ChromaDB, Llama 3.1 de 8B de parámetros y documentos PDF para analizarlos y responder de acuerdo con su contenido. El idioma puede cambiarse en el código.',
      startDate: '2024',
      endDate: '2025',
      links: [
        {
          id: 'project-rag-modelo-espanol-repository',
          label: 'Repositorio de RAG modelo en español',
          href: 'https://github.com/mariogc55/RAG-modelo-en-espa-ol',
          kind: 'repository',
        },
      ],
    },
    {
      id: 'project-teamtrack',
      name: 'TeamTrack',
      summary:
        'Herramienta de seguimiento de proyectos para crear y asignar proyectos y tareas a un equipo. Usa Vue 3, Vue Router, Pinia, Tailwind CSS, Node.js, Express, JWT, PDFKit y PostgreSQL.',
      startDate: '2024',
      endDate: '2025',
      links: [
        {
          id: 'project-teamtrack-repository',
          label: 'Repositorio de TeamTrack',
          href: 'https://github.com/mariogc55/TeamTrack---Seguimiento-de-proyectos',
          kind: 'repository',
        },
      ],
    },
    {
      id: 'project-network-architecture',
      name: 'Arquitectura de red de una empresa',
      summary:
        'Arquitectura de red completa de una empresa, elaborada en Cisco Packet Tracer con conexiones cableadas e inalámbricas.',
      startDate: '2023',
      endDate: '2024',
      links: [
        {
          id: 'project-network-architecture-repository',
          label: 'Repositorio de arquitectura de red',
          href: 'https://github.com/mariogc55/Arquitectura-de-Red-de-una-Empresa',
          kind: 'repository',
        },
      ],
    },
    {
      id: 'project-rag-pdf-scanner-improved',
      name: 'RAG PDF Scanner Improved',
      summary:
        'Versión mejorada de un modelo RAG en inglés, con mejoras descritas en la fuente para hacerlo más rápido y confiable.',
      startDate: '2024',
      endDate: '2025',
      links: [
        {
          id: 'project-rag-pdf-scanner-improved-repository',
          label: 'Repositorio de RAG PDF Scanner Improved',
          href: 'https://github.com/mariogc55/py-RAG-IA-pdf-scaner-improved',
          kind: 'repository',
        },
      ],
    },
    {
      id: 'project-rick-and-morty-api',
      name: 'Rick and Morty API con Vue y Axios',
      summary: 'Aplicación que consume la API de Rick and Morty con Vue y Axios.',
      startDate: '2024',
      endDate: '2025',
      links: [
        {
          id: 'project-rick-and-morty-api-repository',
          label: 'Repositorio de Rick and Morty API',
          href: 'https://github.com/mariogc55/RandM-APi-Vue-Axios',
          kind: 'repository',
        },
      ],
    },
  ],
  education: [],
  experience: [],
  contact: {
    id: 'contact',
  },
  externalLinks: [
    {
      id: 'external-github',
      label: 'GitHub',
      href: 'https://github.com/mariogc55',
      kind: 'repository',
    },
    {
      id: 'external-linkedin',
      label: 'LinkedIn',
      href: 'https://www.linkedin.com/in/mario-guerrero-castillo-b19214283',
      kind: 'professional-network',
    },
  ],
  media: [],
};

export function getSiteContent(): SiteContent {
  return siteContent;
}
