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
      description:
        'Práctica de diseñar, construir y mantener soluciones de software mediante código y procesos estructurados.',
    },
    {
      id: 'skill-artificial-intelligence',
      name: 'Inteligencia artificial',
      category: 'Inteligencia artificial',
      description:
        'Área de la computación que desarrolla sistemas capaces de resolver tareas asociadas con datos, patrones y toma de decisiones.',
    },
    {
      id: 'skill-rag',
      name: 'Retrieval-Augmented Generation (RAG)',
      category: 'Inteligencia artificial',
      description:
        'Enfoque que combina recuperación de información con generación de texto para responder usando fuentes de contexto.',
    },
    {
      id: 'skill-python',
      name: 'Python',
      category: 'Lenguajes y marcado',
      description:
        'Lenguaje de programación de propósito general usado para expresar lógica, automatización y procesamiento de datos.',
    },
    {
      id: 'skill-java',
      name: 'Java',
      category: 'Lenguajes y marcado',
      description:
        'Lenguaje de programación orientado a objetos y ejecutado sobre la máquina virtual de Java.',
    },
    {
      id: 'skill-csharp',
      name: 'C#',
      category: 'Lenguajes y marcado',
      description:
        'Lenguaje de programación del ecosistema .NET para construir aplicaciones y servicios.',
    },
    {
      id: 'skill-c',
      name: 'C',
      category: 'Lenguajes y marcado',
      description:
        'Lenguaje compilado de propósito general con control explícito sobre estructuras y memoria.',
    },
    {
      id: 'skill-html',
      name: 'HTML',
      category: 'Lenguajes y marcado',
      description: 'Lenguaje de marcado que define la estructura semántica de los documentos web.',
    },
    {
      id: 'skill-css',
      name: 'CSS',
      category: 'Lenguajes y marcado',
      description:
        'Lenguaje de estilos para definir presentación, distribución y adaptación de interfaces web.',
    },
    {
      id: 'skill-javascript',
      name: 'JavaScript',
      category: 'Lenguajes y marcado',
      description:
        'Lenguaje de programación utilizado para añadir lógica e interactividad a aplicaciones web.',
    },
    {
      id: 'skill-vue',
      name: 'Vue',
      category: 'Frameworks y herramientas',
      description:
        'Framework progresivo para construir interfaces web reactivas y componentes reutilizables.',
    },
    {
      id: 'skill-axios',
      name: 'Axios',
      category: 'Frameworks y herramientas',
      description: 'Cliente HTTP para la comunicación con APIs y servicios externos.',
    },
    {
      id: 'skill-node',
      name: 'Node.js',
      category: 'Frameworks y herramientas',
      description: 'Entorno de ejecución de JavaScript fuera del navegador.',
    },
    {
      id: 'skill-express',
      name: 'Express',
      category: 'Frameworks y herramientas',
      description: 'Framework web minimalista para crear rutas y servicios HTTP sobre Node.js.',
    },
    {
      id: 'skill-pinia',
      name: 'Pinia',
      category: 'Frameworks y herramientas',
      description: 'Biblioteca de gestión de estado para aplicaciones construidas con Vue.',
    },
    {
      id: 'skill-tailwind',
      name: 'Tailwind CSS',
      category: 'Frameworks y herramientas',
      description: 'Framework de utilidades CSS para componer estilos directamente en el marcado.',
    },
    {
      id: 'skill-postgresql',
      name: 'PostgreSQL',
      category: 'Datos y persistencia',
      description: 'Sistema gestor de bases de datos relacional y de código abierto.',
    },
    {
      id: 'skill-sql',
      name: 'SQL',
      category: 'Datos y persistencia',
      description:
        'Lenguaje para consultar, relacionar y modificar datos en bases de datos relacionales.',
    },
    {
      id: 'skill-chromadb',
      name: 'ChromaDB',
      category: 'Inteligencia artificial',
      description:
        'Base de datos orientada a trabajar con colecciones de embeddings y recuperación semántica.',
    },
    {
      id: 'skill-pdfkit',
      name: 'PDFKit',
      category: 'Frameworks y herramientas',
      description: 'Biblioteca para generar documentos PDF mediante código.',
    },
  ],
  projects: [
    {
      id: 'project-inventory-taker',
      name: 'Inventory Taker',
      summary:
        'Aplicación móvil nativa para Android orientada a la gestión local de inventario, ventas y gastos en tiendas de barrio y minimercados.',
      purpose:
        'Centralizar registros de productos, operaciones de venta, egresos, ganancias y reportes para apoyar la organización diaria de una microempresa.',
      technologies: [
        'Kotlin',
        'Android',
        'Jetpack Compose',
        'Room',
        'CameraX',
        'ML Kit Barcode Scanning',
        'Ktor',
        'Kotlin Serialization',
      ],
      category: 'Aplicaciones móviles',
      status: 'En desarrollo',
      links: [
        {
          id: 'project-inventory-taker-repository',
          label: 'Repositorio de Inventory Taker',
          href: 'https://github.com/mariogc55/inventory-taker',
          kind: 'repository',
        },
      ],
    },
    {
      id: 'project-rag-modelo-espanol',
      purpose:
        'Analizar documentos PDF y responder de acuerdo con su contenido mediante un flujo RAG.',
      technologies: ['ChromaDB', 'Llama 3.1', 'PDF', 'RAG'],
      category: 'Inteligencia artificial',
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
      purpose: 'Organizar proyectos y tareas de un equipo mediante una herramienta de seguimiento.',
      technologies: [
        'Vue 3',
        'Vue Router',
        'Pinia',
        'Tailwind CSS',
        'Node.js',
        'Express',
        'JWT',
        'PDFKit',
        'PostgreSQL',
      ],
      category: 'Gestión de proyectos',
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
      purpose:
        'Representar la arquitectura de red de una empresa mediante conexiones cableadas e inalámbricas.',
      technologies: ['Cisco Packet Tracer'],
      category: 'Infraestructura',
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
      purpose:
        'Presentar una versión mejorada de un modelo RAG en inglés para trabajar con documentos PDF.',
      technologies: ['RAG', 'PDF'],
      category: 'Inteligencia artificial',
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
      purpose:
        'Consultar información de Rick and Morty mediante una interfaz web conectada a una API.',
      technologies: ['Vue', 'Axios', 'Rick and Morty API'],
      category: 'Aplicaciones web',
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
