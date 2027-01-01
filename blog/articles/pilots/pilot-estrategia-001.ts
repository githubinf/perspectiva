import type { BlogArticle } from '../../types.ts';

const article: BlogArticle = {
  id: 'pilot-estrategia-001',
  slug: 'piloto-arquitectura-de-un-proyecto-digital',
  path: '/blog/articulo/piloto-arquitectura-de-un-proyecto-digital/',
  categoryId: 'cat-estrategia-arquitectura-digital',
  categorySlug: 'estrategia-y-arquitectura-digital',
  title:
    'Arquitectura básica de un proyecto digital sostenible: piezas, capas y criterios para crecer sin rehacerlo',
  subtitle:
    'Cómo organizar capas, taxonomías, URLs estables y mantenimiento operativo para que un proyecto ya diseñado pueda crecer con orden y sin deuda estructural.',
  excerpt:
    'Un marco práctico en cuatro capas para sostener la arquitectura viva de un proyecto digital: identidad, información, activos y operación, con criterios claros para escalar sin reconstruir la base.',
  author: {
    id: 'francisco-gonzalez',
    name: 'Francisco González',
    role: 'Editor y autor en FG Perspectiva',
    url: '/sobre-fg-perspectiva/',
  },
  status: 'published',
  createdAt: '2026-12-27T00:00:00Z',
  updatedAt: '2027-01-01T14:07:00Z',
  publishedAt: '2026-12-30T13:35:51Z',
  reviewedAt: '2026-12-30T13:33:05Z',
  reviewedBy: 'Editor FG Perspectiva',
  readingTimeMinutes: 11,
  tags: [
    'arquitectura digital',
    'arquitectura de la información',
    'sostenibilidad digital',
    'taxonomía editorial',
    'gestión de proyectos',
  ],
  featured: false,
  coverImage: {
    url: '/images/blog/piloto-arquitectura-de-un-proyecto-digital.jpg',
    alt: 'Maqueta en cuatro capas de verde bosque, salvia, nogal y alabastro con varillas de latón representando una arquitectura digital sostenible.',
    width: 1376,
    height: 768,
    caption: 'Cuatro capas alineadas y separadas: base estable para crecer sin rehacer la estructura.',
  },
  relatedArticleSlugs: [
    'modelos-de-negocio-online',
    'piloto-organizacion-editorial-de-un-blog-tematico',
  ],
  aiAssisted: true,
  seo: {
    title: 'Arquitectura de un proyecto digital | FG Perspectiva',
    description:
      'Guía de arquitectura para un proyecto digital sostenible: cuatro capas, taxonomías, URLs estables y revisión trimestral para crecer sin rehacerlo.',
    ogImage:
      'https://fgperspectiva.vercel.app/images/blog/piloto-arquitectura-de-un-proyecto-digital.jpg',
    ogImageAlt:
      'Maqueta en cuatro capas de verde bosque, salvia, nogal y alabastro con varillas de latón representando una arquitectura digital sostenible.',
    twitterImage:
      'https://fgperspectiva.vercel.app/images/blog/piloto-arquitectura-de-un-proyecto-digital.jpg',
    twitterImageAlt:
      'Maqueta en cuatro capas de verde bosque, salvia, nogal y alabastro con varillas de latón representando una arquitectura digital sostenible.',
  },
  content: [
    {
      type: 'paragraph',
      text: 'Superada la etapa inicial de definir qué problema resolver y a quién dirigirse, muchos proyectos digitales topan con un obstáculo distinto. No falla la idea, sino cómo conviven las piezas cuando el archivo empieza a crecer. Aparecen categorías repetidas, páginas que nadie recuerda por qué existen, enlaces internos contradictorios y cambios técnicos que obligan a reorganizar todo cada semestre.',
    },
    {
      type: 'paragraph',
      text: 'El punto de partida es diseñar un proyecto digital desde cero tomando las cinco decisiones fundacionales previas al lanzamiento. La arquitectura sostenible aborda el tramo siguiente. Explica cómo organizar ese espacio para admitir nuevos contenidos, recursos y líneas de trabajo sin perder claridad ni acumular deuda estructural.',
      segments: [
        {
          type: 'text',
          text: 'El punto de partida es ',
        },
        {
          type: 'link',
          id: 'lnk-pilot-estrategia-01',
          anchorText: 'diseñar un proyecto digital desde cero',
          targetPath: '/blog/articulo/como-disenar-un-proyecto-digital-desde-cero/',
          relationType: 'editorial_contextual',
        },
        {
          type: 'text',
          text: ' tomando las cinco decisiones fundacionales previas al lanzamiento. La arquitectura sostenible aborda el tramo siguiente. Explica cómo organizar ese espacio para admitir nuevos contenidos, recursos y líneas de trabajo sin perder claridad ni acumular deuda estructural.',
        },
      ],
    },
    {
      type: 'heading',
      level: 2,
      id: 'diferencia-entre-diseno-inicial-y-arquitectura',
      text: 'Qué distingue la arquitectura de un proyecto del diseño inicial',
    },
    {
      type: 'paragraph',
      text: 'Conviene separar ambos planos porque responden a preguntas distintas. El diseño inicial decide el propósito, el público, la propuesta de valor, el activo central y los primeros canales de descubrimiento. Es una definición de rumbo que reduce la ambigüedad antes de construir.',
    },
    {
      type: 'paragraph',
      text: 'La arquitectura sostenible gobierna la estructura viva del proyecto a lo largo del tiempo. Define qué capas lo componen, cómo se nombran sus secciones y qué direcciones deben permanecer estables. También traza dónde acaba lo editorial, dónde empieza lo comercial y qué rutinas sostienen el orden al pasar de seis piezas a sesenta o más.',
    },
    {
      type: 'callout',
      title: 'Criterio de base',
      text: 'Una buena arquitectura no es la más sofisticada ni la que anticipa escenarios improbables. Es la que permite incorporar una pieza nueva en pocos minutos sabiendo exactamente dónde encaja, qué aporta y a qué otras piezas debe conectarse.',
    },
    {
      type: 'heading',
      level: 2,
      id: 'cuatro-capas-proyecto-digital-sostenible',
      text: 'Las cuatro capas de un proyecto digital sostenible',
    },
    {
      type: 'paragraph',
      text: 'Pensar un proyecto por capas evita que una modificación menor —por ejemplo, cambiar una herramienta de publicación o añadir un recurso nuevo— arrastre consecuencias innecesarias sobre todo el sitio. Cuatro capas bien diferenciadas suelen bastar para la mayoría de los proyectos editoriales, educativos o de servicios digitales independientes.',
    },
    {
      type: 'heading',
      level: 3,
      id: 'capa-proposito-e-identidad',
      text: '1. Capa de propósito e identidad editorial',
    },
    {
      type: 'paragraph',
      text: 'Es la capa más estable y la que rara vez debería cambiar. Define qué territorio temático ocupa el proyecto, qué enfoque adopta frente a su lector y qué criterios determinan lo que entra y lo que queda fuera del catálogo. No se trata de un eslogan, sino de un límite operativo: cuando esta capa es nítida, resulta sencillo rechazar temas oportunistas que solo generan ruido.',
    },
    {
      type: 'paragraph',
      text: 'En la práctica, conviene mantener una página de presentación actualizada y coherente con el resto del sitio. A ello se suma un documento breve de criterios editoriales. Debe recoger el tono, la profundidad esperada, la política de fuentes verificables y las reglas para actualizar piezas antiguas.',
    },
    {
      type: 'heading',
      level: 3,
      id: 'capa-arquitectura-informacion-y-urls',
      text: '2. Capa de arquitectura de la información y URLs estables',
    },
    {
      type: 'paragraph',
      text: 'Aquí se decide cómo descubre, recorre y comprende el lector todo lo que contiene el proyecto. En Information Architecture: For the Web and Beyond (O’Reilly Media, cuarta edición, 2015), Louis Rosenfeld, Peter Morville y Jorge Arango ofrecen un marco de referencia claro. La arquitectura de la información articula sistemas interdependientes —organización, etiquetado, navegación, búsqueda y metadatos— dentro de ecosistemas digitales amplios.',
    },
    {
      type: 'paragraph',
      text: 'Traducido a un proyecto pequeño o mediano, esa capa exige tres decisiones disciplinadas:',
    },
    {
      type: 'list',
      style: 'unordered',
      items: [
        'Categorías claras y no solapadas: cada sección debe responder a una necesidad concreta del lector, con nombres descriptivos y comprensibles sin jerga interna.',
        'Profundidad de clics razonable y navegación predecible: las páginas clave deben quedar accesibles mediante una navegación sencilla desde la portada o el índice principal. No existe una cifra universal de clics, pero evitar anidamientos innecesarios mejora la orientación y la profundidad de rastreo.',
        'Etiquetado coherente en el tiempo: usar el mismo término para designar un concepto en el menú, en los encabezados, en las rutas internas y en los datos estructurados evita fricción cognitiva.',
      ],
    },
    {
      type: 'paragraph',
      text: 'Junto a la navegación, las direcciones web (URLs) actúan como cimiento de la memoria del proyecto. En Cool URIs don’t change (W3C, 1998), Tim Berners-Lee ya advertía que las rutas pierden estabilidad cuando incorporan detalles volátiles de implementación. Extensiones de archivo, nombres de tecnologías, fechas innecesarias o reorganizaciones internas rompen referencias externas, enlaces internos y confianza acumulada.',
    },
    {
      type: 'paragraph',
      text: 'En la misma línea, la documentación de Google Search Central sobre estructura de URLs recomienda emplear palabras simples, descriptivas y en el idioma del lector. Conviene separar términos con guiones en lugar de guiones bajos y mantener el uso coherente de minúsculas. También pide limitar parámetros innecesarios, evitar fragmentos para diferenciar páginas y usar enlaces internos consistentes.',
    },
    {
      type: 'paragraph',
      text: 'Dos piezas técnicas complementan esta capa. La etiqueta canonical señala cuál es la URL preferida cuando existen páginas iguales o muy similares. El sitemap XML, por su parte, facilita descubrir las URLs importantes declaradas para rastreo. Ninguna sustituye una arquitectura coherente, enlaces internos útiles ni una correcta gestión de URLs.',
    },
    {
      type: 'heading',
      level: 3,
      id: 'capa-activos-propios-y-canales',
      text: '3. Capa de activos propios frente a canales prestados',
    },
    {
      type: 'paragraph',
      text: 'Una arquitectura sostenible distingue con nitidez entre el lugar donde reside el valor acumulado y los canales que ayudan a distribuirlo. El sitio web propio, su archivo estructurado de contenidos, sus guías reutilizables y su lista de suscripción directa pertenecen al primer grupo: son activos cuya organización, formato y disponibilidad permanecen bajo control del proyecto.',
    },
    {
      type: 'paragraph',
      text: 'Las redes sociales, los buscadores o los directorios de terceros pertenecen al segundo grupo. Cumplen una función valiosa de descubrimiento y conversación, pero sus reglas de alcance cambian fuera de tu control. La regla arquitectónica es sencilla: todo esfuerzo relevante en un canal prestado debería poder remitir, cuando tenga sentido, a una pieza propia bien ordenada y duradera.',
    },
    {
      type: 'heading',
      level: 3,
      id: 'capa-operacion-y-mantenimiento',
      text: '4. Capa de operación, revisión y mantenimiento',
    },
    {
      type: 'paragraph',
      text: 'Un proyecto sin capa operativa envejece incluso aunque siga publicando. Esta capa reúne las rutinas mínimas que sostienen la fiabilidad de la estructura. Incluye estados editoriales diferenciados (borrador, en revisión, publicado y archivado), comprobación de enlaces internos y actualización periódica de artículos clave.',
    },
    {
      type: 'paragraph',
      text: 'También abarca decisiones tecnológicas básicas como copias de seguridad periódicas y formatos abiertos o portables para el contenido. Conviene reducir además la dependencia de complementos prescindibles que dificulten migrar o mantener el sitio años después.',
    },
    {
      type: 'list',
      style: 'unordered',
      items: [
        'Capa 1 — Propósito e identidad: delimita enfoque y criterios editoriales (ej.: página de presentación y guía de estilo). Ritmo de cambio: muy bajo.',
        'Capa 2 — Información y URLs: ordena navegación, taxonomía y rutas estables (ej.: categorías, sitemap XML y canonical). Ritmo de cambio: bajo.',
        'Capa 3 — Activos y canales: separa el valor propio de la distribución externa (ej.: archivo del blog y lista directa). Ritmo de cambio: medio.',
        'Capa 4 — Operación y mantenimiento: sostiene calidad, enlaces y portabilidad (ej.: estados editoriales y revisiones). Ritmo de cambio: continuo.',
      ],
    },
    {
      type: 'heading',
      level: 2,
      id: 'separar-taxonomia-editorial-y-comercial',
      text: 'Por qué separar la taxonomía editorial de la comercial',
    },
    {
      type: 'paragraph',
      text: 'Uno de los fallos arquitectónicos más frecuentes en proyectos independientes es mezclar en un mismo menú, carpeta o sistema de categorías los contenidos formativos con las páginas de oferta o venta. A corto plazo parece práctico agruparlo todo bajo un mismo paraguas; a medio plazo genera confusión tanto en el lector como en quien gestiona el sitio.',
    },
    {
      type: 'paragraph',
      text: 'La taxonomía editorial organiza el conocimiento según las preguntas del lector: guías, análisis, conceptos y metodologías. Su éxito depende de mantener coherencia temática y una estrategia de contenidos ordenada donde cada artículo refuerce a su categoría sin competir consigo mismo.',
      segments: [
        {
          type: 'text',
          text: 'La taxonomía editorial organiza el conocimiento según las preguntas del lector: guías, análisis, conceptos y metodologías. Su éxito depende de mantener coherencia temática y ',
        },
        {
          type: 'link',
          id: 'lnk-pilot-estrategia-02',
          anchorText: 'una estrategia de contenidos ordenada',
          targetPath: '/blog/articulo/estrategia-de-contenidos-para-un-blog-desde-cero/',
          relationType: 'editorial_contextual',
        },
        {
          type: 'text',
          text: ' donde cada artículo refuerce a su categoría sin competir consigo mismo.',
        },
      ],
    },
    {
      type: 'paragraph',
      text: 'La taxonomía comercial, en cambio, organiza las propuestas de valor, recursos propios, libros, servicios o líneas de monetización. Responde a otra intención y sigue un ritmo de cambio distinto: una oferta puede retirarse, renombrarse o replantearse sin alterar las categorías informativas del blog. Para conectar ambas capas con sobriedad bastan tres criterios sencillos:',
    },
    {
      type: 'list',
      style: 'unordered',
      items: [
        'Pertinencia real: el destino comercial debe resolver una necesidad directamente relacionada con el tema del artículo.',
        'Contexto útil: el enlace debe aparecer en el punto exacto donde ayuda al lector a profundizar, no al margen del argumento.',
        'Independencia editorial: la recomendación comercial no debe alterar el criterio informativo ni forzar la navegación.',
      ],
    },
    {
      type: 'heading',
      level: 2,
      id: 'deuda-estructural-ejemplo-ilustrativo',
      text: 'Deuda estructural frente a arquitectura mantenible: un ejemplo ilustrativo',
    },
    {
      type: 'paragraph',
      text: 'Conviene diferenciar además dos problemas cercanos. La deuda técnica nace de decisiones de implementación que acumulan complejidad en código, herramientas o formatos difíciles de mantener. La deuda estructural procede de decisiones organizativas —como taxonomías confusas o rutas volátiles— que complican el crecimiento aunque la tecnología funcione bien.',
    },
    {
      type: 'paragraph',
      text: 'Para visualizar estas decisiones en la práctica, consideremos un escenario puramente ilustrativo, no correspondiente a un caso real medido. Imagina un blog de productividad independiente que publica un artículo semanal durante un año y medio.',
    },
    {
      type: 'list',
      style: 'unordered',
      items: [
        'Escenario con deuda estructural: las rutas incluyen año y mes, conviven dieciocho etiquetas sin criterio fijo y dos páginas repiten la misma guía. Además, los recursos comerciales se mezclan dentro del blog. Al lanzar una línea nueva o actualizar artículos antiguos, cada ajuste obliga a rastrear enlaces rotos, fusionar URLs y rediseñar el menú.',
        'Escenario con arquitectura mantenible: las URLs omiten fechas y tecnologías, y las categorías se acotan a cuatro pilares estables. Cada tema se revisa antes de redactar para evitar solapamientos, y las ofertas viven en rutas separadas. Al superar las setenta piezas, crecer exige añadir contenidos y enlaces puntuales, no rehacer los cimientos.',
      ],
    },
    {
      type: 'heading',
      level: 2,
      id: 'escalabilidad-modular-sin-sobreingenieria',
      text: 'Criterios de escalabilidad modular sin sobreingeniería',
    },
    {
      type: 'paragraph',
      text: 'Preparar un proyecto para crecer no significa construir hoy la infraestructura de un medio con veinte redactores. La sobreingeniería consume tiempo y energía antes de que exista validación real. El enfoque modular busca el equilibrio opuesto: diseñar piezas simples con límites claros que puedan ampliarse o sustituirse por partes.',
    },
    {
      type: 'list',
      style: 'ordered',
      items: [
        'Aísla los datos del diseño visual: guardar contenidos y metadatos en estructuras claras (y no incrustados en maquetaciones rígidas) facilita rediseñar la interfaz sin perder ni reescribir el archivo.',
        'Prioriza el enlazado intencionado sobre el volumen: unos pocos enlaces internos bien justificados hacia piezas complementarias ayudan mucho más al lector que saturar cada párrafo de salidas innecesarias.',
        'Exige una función clara antes de abrir una sección nueva: si una nueva categoría no tiene previsión real de alojar varios contenidos distintos y útiles, conviene integrarla temporalmente dentro de una existente.',
        'Mantén el control de estados fuera de lo público: trabajar con borradores, revisiones y publicaciones explícitas evita que ideas sin madurar o pruebas técnicas terminen indexadas o expuestas al lector.',
      ],
    },
    {
      type: 'heading',
      level: 2,
      id: 'revision-trimestral-sostener-estructura',
      text: 'Lista de revisión trimestral para sostener la estructura',
    },
    {
      type: 'paragraph',
      text: 'Una vez al trimestre basta con dedicar una sesión breve de auditoría para evitar que la acumulación diaria deteriore la arquitectura:',
    },
    {
      type: 'list',
      style: 'ordered',
      items: [
        'Revisar el árbol de categorías y detectar si alguna quedó vacía, demasiado amplia o solapada con otra.',
        'Comprobar que no existan URLs rotas, enlaces internos obsoletos ni páginas importantes huérfanas sin entrada desde el resto del sitio.',
        'Confirmar que las páginas de presentación, autoría y ofertas vigentes reflejan la etapa actual del proyecto.',
        'Identificar artículos fundacionales que necesiten actualización por cambios en referencias, herramientas o criterios.',
        'Archivar o consolidar piezas duplicadas o desfasadas antes de seguir añadiendo contenido nuevo sobre la misma pregunta.',
      ],
    },
    {
      type: 'heading',
      level: 2,
      id: 'preguntas-frecuentes-arquitectura-digital',
      text: 'Preguntas frecuentes sobre arquitectura digital sostenible',
    },
    {
      type: 'heading',
      level: 3,
      id: 'faq-cuantas-categorias-son-adecuadas',
      text: '¿Cuántas categorías conviene tener al principio?',
    },
    {
      type: 'paragraph',
      text: 'No existe una cifra universal, pero para un proyecto independiente que empieza suele ser preferible trabajar con entre tres y seis categorías claramente diferenciadas. Ese rango permite cubrir las grandes líneas temáticas sin dispersar el esfuerzo ni mostrar secciones vacías al visitante.',
    },
    {
      type: 'heading',
      level: 3,
      id: 'faq-cambiar-urls-proyecto-en-marcha',
      text: '¿Conviene cambiar las URLs de un proyecto ya publicado para «ordenarlas»?',
    },
    {
      type: 'paragraph',
      text: 'Solo cuando exista un problema real de claridad, duplicidad o migración inevitable. En esos casos procede aplicar una redirección 301 (permanente) hacia la página equivalente: conserva la continuidad cuando una URL cambia definitivamente o se reorganiza el árbol. No conviene abusar de redirecciones indiscriminadas; si una dirección funciona y tiene historial, mantenerla suele valer más que un retoque cosmético.',
    },
    {
      type: 'heading',
      level: 3,
      id: 'faq-reorganizar-sin-rehacer-todo',
      text: '¿Qué hacer si el proyecto actual ya creció con desorden?',
    },
    {
      type: 'paragraph',
      text: 'No suele hacer falta empezar de cero. Primero inventaria qué páginas existen y qué función cumple cada una; después, fija las cuatro capas y la taxonomía objetivo. Por último, corrige de forma gradual —empezando por la navegación principal, las páginas clave y los enlaces internos— sin romper de golpe las rutas vigentes.',
    },
    {
      type: 'heading',
      level: 2,
      id: 'referencias-consultadas',
      text: 'Referencias consultadas',
    },
    {
      type: 'list',
      style: 'unordered',
      items: [
        'Berners-Lee, Tim (1998). Cool URIs don’t change. World Wide Web Consortium (W3C). https://www.w3.org/Provider/Style/URI',
        'Google Search Central. Prácticas recomendadas sobre la estructura de URLs. https://developers.google.com/search/docs/crawling-indexing/url-structure',
        'Rosenfeld, Louis; Morville, Peter; Arango, Jorge (2015). Information Architecture: For the Web and Beyond (4.ª edición). O’Reilly Media.',
      ],
    },
    {
      type: 'heading',
      level: 2,
      id: 'conclusion-estabilidad-y-flexibilidad',
      text: 'Estabilidad en la base, flexibilidad en la superficie',
    },
    {
      type: 'paragraph',
      text: 'La arquitectura de un proyecto digital sostenible no busca inmovilizar lo que construyes, sino elegir con cuidado qué debe permanecer firme para que todo lo demás pueda evolucionar sin fricción. Propósito claro, información bien etiquetada, URLs estables, separación entre lo editorial y lo comercial, y una rutina sencilla de mantenimiento forman una base más valiosa que cualquier plantilla pasajera.',
    },
    {
      type: 'paragraph',
      text: 'Cuando esas capas trabajan juntas, cada nuevo artículo o recurso no aumenta el desorden: refuerza el archivo, mejora el recorrido del lector y convierte el tiempo invertido en una estructura capaz de sostenerse durante años.',
    },
  ],
};

export default article;
