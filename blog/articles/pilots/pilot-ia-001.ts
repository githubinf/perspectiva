import type { BlogArticle } from '../../types.ts';

const article: BlogArticle = {
  id: 'pilot-ia-001',
  slug: 'piloto-flujo-de-revision-humana-con-ia',
  path: '/blog/articulo/piloto-flujo-de-revision-humana-con-ia/',
  categoryId: 'cat-ia-productividad',
  categorySlug: 'inteligencia-artificial-y-productividad',
  title:
    'Flujo de revisión humana para borradores asistidos con IA: protocolo de control y calidad',
  subtitle:
    'Un procedimiento operativo en cuatro compuertas para verificar datos, evitar el sesgo de automatización y mantener trazabilidad editorial antes de publicar cualquier texto asistido.',
  excerpt:
    'Protocolo práctico de revisión humana para borradores asistidos con IA: cuatro compuertas de control, criterios de rechazo, lista de verificación y gestión ordenada de estados editoriales.',
  author: {
    id: 'francisco-gonzalez',
    name: 'Francisco González',
    role: 'Editor y autor en FG Perspectiva',
    url: '/sobre-fg-perspectiva/',
  },
  status: 'published',
  createdAt: '2026-12-27T00:00:00Z',
  updatedAt: '2026-12-31T12:19:02Z',
  publishedAt: '2026-12-31T12:19:02Z',
  reviewedAt: '2026-12-31T12:17:35Z',
  reviewedBy: 'Editor FG Perspectiva',
  readingTimeMinutes: 9,
  tags: [
    'revisión humana',
    'inteligencia artificial',
    'productividad con IA',
    'flujos de trabajo',
    'control editorial',
    'verificación factual',
  ],
  featured: false,
  coverImage: {
    url: '/images/blog/piloto-flujo-de-revision-humana-con-ia.jpg',
    alt: 'Cuatro losetas de piedra travertino marfil separadas por divisores de nogal sobre mesa de roble claro, acompañadas por una lupa de latón satinado, un bolígrafo metálico sobre reposapiés de nogal, un cilindro verde bosque mate y una ficha cerámica salvia, representando cuatro compuertas de revisión humana para borradores asistidos con IA',
    width: 1376,
    height: 768,
    caption: 'Cuatro compuertas de inspección, edición y aprobación humana antes de publicar.',
  },
  relatedArticleSlugs: ['estrategia-de-contenidos-para-un-blog-desde-cero'],
  aiAssisted: true,
  seo: {
    title: 'Revisión humana para borradores con IA | FG Perspectiva',
    description:
      'Aplica un flujo de revisión humana en cuatro compuertas para borradores asistidos con IA: verificación factual, criterios de rechazo y trazabilidad.',
    ogImage:
      'https://fgperspectiva.vercel.app/images/blog/piloto-flujo-de-revision-humana-con-ia.jpg',
    ogImageAlt:
      'Cuatro losetas de travertino con divisores de nogal, lupa de latón y sello verde bosque representando cuatro compuertas de revisión humana para IA',
    twitterImage:
      'https://fgperspectiva.vercel.app/images/blog/piloto-flujo-de-revision-humana-con-ia.jpg',
    twitterImageAlt:
      'Cuatro losetas de travertino con divisores de nogal, lupa de latón y sello verde bosque representando cuatro compuertas de revisión humana para IA',
  },
  content: [
    {
      type: 'paragraph',
      text: 'La facilidad para obtener un primer borrador convincente ha desplazado el verdadero cuello de botella del trabajo editorial. Cuando una herramienta redacta párrafos bien construidos en segundos, la tentación habitual consiste en leerlos por encima, corregir dos palabras y pulsar publicar. El resultado de ese atajo rara vez se nota en la ortografía: aparece en datos imprecisos, referencias inexistentes, argumentos intercambiables y decisiones que nadie puede explicar meses después.',
    },
    {
      type: 'paragraph',
      text: 'Si partes de cero en la comprensión de cómo operan estos sistemas, conviene repasar primero qué es la inteligencia artificial generativa y cuáles son sus límites estructurales. A partir de esa base, esta guía se centra exclusivamente en la ejecución operativa: diseñar un flujo de revisión humana para borradores asistidos con IA que proteja la fiabilidad, la voz propia y la trazabilidad sin convertir cada pieza en un proceso burocrático interminable.',
      segments: [
        {
          type: 'text',
          text: 'Si partes de cero en la comprensión de cómo operan estos sistemas, conviene repasar primero qué es la ',
        },
        {
          type: 'link',
          id: 'lnk-pilot-ia-generativa-01',
          anchorText: 'inteligencia artificial generativa',
          targetPath: '/blog/articulo/que-es-la-inteligencia-artificial-generativa/',
          relationType: 'editorial_contextual',
          ariaLabel:
            'Ir al artículo Qué es la inteligencia artificial generativa y cómo está transformando el trabajo digital',
        },
        {
          type: 'text',
          text: ' y cuáles son sus límites estructurales. A partir de esa base, esta guía se centra exclusivamente en la ejecución operativa: diseñar un flujo de revisión humana para borradores asistidos con IA que proteja la fiabilidad, la voz propia y la trazabilidad sin convertir cada pieza en un proceso burocrático interminable.',
        },
      ],
    },
    {
      type: 'heading',
      level: 2,
      id: 'que-falla-sin-revision-estructurada',
      text: 'Por qué una lectura rápida no basta: los fallos típicos al revisar borradores con IA',
    },
    {
      type: 'paragraph',
      text: 'Revisar un texto producido con asistencia de IA exige una atención distinta a la de corregir un borrador escrito desde cero por una persona. Un autor humano suele dejar visibles sus dudas o sus lagunas; un modelo generativo mantiene la misma seguridad expresiva tanto cuando resume un hecho contrastado como cuando fabrica una afirmación incorrecta.',
    },
    {
      type: 'paragraph',
      text: 'El perfil de riesgos de IA generativa del Instituto Nacional de Estándares y Tecnología estadounidense (NIST AI 600-1, publicado en julio de 2024 como complemento al AI Risk Management Framework) identifica precisamente dos factores que se retroalimentan en la práctica diaria: la confabulación —contenido falso o fabricado expuesto con tono convincente— y la configuración humano-IA deficiente, donde la confianza excesiva en el sistema debilita la supervisión crítica.',
    },
    {
      type: 'list',
      style: 'unordered',
      items: [
        'Confabulación factual: cifras plausibles, estudios inexistentes, citas atribuidas a autores equivocados o fechas desactualizadas redactadas con apariencia profesional.',
        'Sesgo de automatización: tendencia humana a aceptar como válida una salida fluida y bien formateada, relajando las comprobaciones que sí se harían sobre una nota propia.',
        'Homogeneización editorial: estructuras repetidas, introducciones intercambiables y conclusiones vacías que diluyen la identidad de la publicación.',
        'Descuido de privacidad y confidencialidad: incorporación involuntaria de datos internos, borradores privados o información sensible al preparar instrucciones externas.',
        'Ausencia de responsabilidad trazable: cuando nadie queda registrado como revisor ni existe una separación real entre borrador y publicación, cualquier error queda sin dueño.',
      ],
    },
    {
      type: 'quote',
      text: 'Una revisión humana sustantiva no consiste en aprobar la fluidez del texto; consiste en auditar si cada afirmación se sostiene, si cada decisión aporta valor al lector y si una persona real asume la responsabilidad editorial de publicarlo.',
    },
    {
      type: 'heading',
      level: 2,
      id: 'marcos-de-referencia-editorial-y-regulatoria',
      text: 'Qué exigen los estándares actuales de calidad y responsabilidad editorial',
    },
    {
      type: 'paragraph',
      text: 'Contar con un protocolo formal de revisión humana no responde solo a una precaución interna. Tres referencias públicas recientes coinciden en situar la supervisión humana como requisito central:',
    },
    {
      type: 'list',
      style: 'unordered',
      items: [
        'NIST AI 600-1 (Generative AI Profile): recomienda articular la gestión en cuatro funciones —gobernar, mapear, medir y gestionar— definiendo explícitamente en qué puntos resulta obligatorio el control humano antes de difundir o ejecutar una salida.',
        'Reglamento Europeo de IA, Artículo 50: contempla obligaciones de transparencia para contenido generado artificialmente dirigido al público en asuntos de interés general, y vincula la excepción para texto con la existencia de una revisión humana real —no un mero repaso ortográfico— y de una persona física o jurídica que asuma la responsabilidad editorial.',
        'Guía de Google Search Central sobre contenido generado con IA: señala que el uso de automatización como apoyo no está prohibido, pero exige priorizar utilidad original centrada en las personas (people-first), revisar y verificar manualmente cada dato y evitar la producción masiva de bajo valor (abuso de contenido a escala).',
      ],
    },
    {
      type: 'paragraph',
      text: 'Ninguna de estas referencias garantiza resultados comerciales ni posicionamiento en buscadores. Su valor práctico reside en que marcan un listón claro: el borrador asistido es un insumo de trabajo, nunca un producto terminado.',
    },
    {
      type: 'heading',
      level: 2,
      id: 'protocolo-cuatro-compuertas',
      text: 'Protocolo de revisión humana en cuatro compuertas',
    },
    {
      type: 'paragraph',
      text: 'Para que la revisión funcione de verdad incluso en equipos de una sola persona, conviene dividirla en cuatro compuertas secuenciales. Ninguna debería saltarse ni mezclarse en una única pasada apresurada, porque corregir tono y verificar hechos exigen actitudes mentales distintas.',
    },
    {
      type: 'heading',
      level: 3,
      id: 'compuerta-1-marco-e-insumos',
      text: 'Compuerta 1: Marco de entrada, fuentes reales y alcance',
    },
    {
      type: 'paragraph',
      text: 'La revisión más barata ocurre antes de redactar. Antes de pedir cualquier borrador largo, define en una ficha breve el objetivo de la pieza, el público real, los límites del tema, el inventario existente que no debe repetirse y las fuentes verificables sobre las que trabajará el texto. También conviene indicar expresamente qué datos quedan prohibidos (cifras inventadas, estudios no verificados o información confidencial).',
    },
    {
      type: 'paragraph',
      text: 'Criterio de paso: el encargo es específico y está conectado con la organización editorial de un blog temático ya definida, evitando duplicar artículos publicados o enlazar borradores no públicos.',
      segments: [
        {
          type: 'text',
          text: 'Criterio de paso: el encargo es específico y está conectado con la ',
        },
        {
          type: 'link',
          id: 'lnk-pilot-ia-organizacion-01',
          anchorText: 'organización editorial de un blog temático',
          targetPath: '/blog/articulo/piloto-organizacion-editorial-de-un-blog-tematico/',
          relationType: 'editorial_contextual',
          ariaLabel:
            'Ir al artículo Organización editorial de un blog temático orientado a SEO: taxonomías, clústeres y mantenimiento del archivo',
        },
        {
          type: 'text',
          text: ' ya definida, evitando duplicar artículos publicados o enlazar borradores no públicos.',
        },
      ],
    },
    {
      type: 'heading',
      level: 3,
      id: 'compuerta-2-verificacion-factual',
      text: 'Compuerta 2: Verificación factual, fuentes y vigencia',
    },
    {
      type: 'paragraph',
      text: 'Con el borrador completo sobre la mesa, la primera lectura humana debe ignorar el estilo y centrarse exclusivamente en comprobar hechos. Subraya cada cifra, fecha, norma, nombre de organismo, cita técnica y afirmación causal. Contrasta cada elemento contra la fuente primaria oficial; si una frase no puede respaldarse con evidencia real, se elimina o se reformula de manera explícita como ejemplo ilustrativo o recomendación editorial.',
    },
    {
      type: 'paragraph',
      text: 'Criterio de rechazo inmediato: presencia de enlaces inventados, estadísticas sin fuente contrastable, referencias atribuidas incorrectamente o recomendaciones obsoletas en temas tecnológicos o regulatorios.',
    },
    {
      type: 'heading',
      level: 3,
      id: 'compuerta-3-edicion-estructura-y-utilidad',
      text: 'Compuerta 3: Edición estructural, utilidad y eliminación de relleno',
    },
    {
      type: 'paragraph',
      text: 'Superada la auditoría factual, toca actuar como editor exigente. Lee la pieza evaluando si responde de verdad a la intención del lector desde los primeros párrafos, si cada apartado añade información nueva y si las listas o subtítulos responden a la lógica del tema en lugar de repetir siempre la misma plantilla.',
    },
    {
      type: 'paragraph',
      text: 'Recorta sin miramientos los rodeos de apertura, las frases obvias, la repetición forzada de palabras clave y los cierres que solo repiten lo ya dicho. Reescribe con tu criterio los pasajes donde la herramienta se limite a generalizar: ahí es donde una pieza pasa de correcta a realmente útil.',
    },
    {
      type: 'heading',
      level: 3,
      id: 'compuerta-4-aprobacion-y-trazabilidad',
      text: 'Compuerta 4: Separación de estados, trazabilidad y aprobación explícita',
    },
    {
      type: 'paragraph',
      text: 'Un flujo fiable impide que el sistema que genera o valida el borrador cambie el estado a publicado por su cuenta. El contenido asistido debe recorrer estados claros e independientes:',
    },
    {
      type: 'list',
      style: 'ordered',
      items: [
        'draft (borrador): versión de trabajo invisible para el lector público y excluida de sitemaps y enlaces internos desde otros artículos.',
        'in_review (en revisión): texto y metadatos validados técnicamente, con revisor humano identificado y fecha de revisión registrada, pendiente únicamente de autorización final.',
        'published (publicado): estado accesible solo tras autorización humana expresa e inequívoca vinculada al identificador del artículo, acompañada de una fecha ISO de publicación válida.',
      ],
    },
    {
      type: 'paragraph',
      text: 'Registrar quién revisó la pieza, cuándo aprobó el texto y qué autorización permitió publicarla protege la integridad del proyecto cuando el archivo crece y varias personas —o herramientas— intervienen en momentos distintos.',
    },
    {
      type: 'heading',
      level: 2,
      id: 'checklist-operativo-previo-a-publicacion',
      text: 'Lista de verificación rápida antes de aprobar la publicación',
    },
    {
      type: 'list',
      style: 'unordered',
      items: [
        'Exactitud: todas las cifras, normativas, fechas y nombres de terceros han sido contrastados en su fuente original.',
        'Distinción clara: los ejemplos ilustrativos, las hipótesis y las opiniones editoriales no se presentan como datos medidos.',
        'Valor propio: el artículo ofrece explicaciones, criterios o aplicaciones que no son una paráfrasis genérica de otras páginas.',
        'Enlaces limpios: cada enlace interno apunta a un destino real publicado, sin duplicar URLs ni forzar recomendaciones irrelevantes.',
        'Coherencia de metadatos: título SEO, metadescripción, categoría oficial, extracto y texto alternativo de imagen reflejan el contenido real.',
        'Control humano registrado: el campo de asistencia de IA está declarado correctamente y existe aprobación explícita del responsable editorial.',
      ],
    },
    {
      type: 'heading',
      level: 2,
      id: 'fatiga-de-revision-y-escenario-ilustrativo',
      text: 'Cómo evitar la fatiga de revisión y el sesgo de automatización',
    },
    {
      type: 'paragraph',
      text: 'El punto débil de casi cualquier flujo humano es la rutina. Cuando revisas seis borradores seguidos del mismo tema al final del día, la vista tiende a deslizarse por encima de frases que suenan familiares y los errores sutiles pasan inadvertidos. Separar fases y limitar el lote diario resulta más eficaz que confiar en la fuerza de voluntad.',
    },
    {
      type: 'callout',
      title: 'Escenario ilustrativo de ritmo de revisión (no representa datos reales)',
      text: 'Imagina a un editor independiente que publica una guía técnica por semana usando IA como apoyo para esquemas y primeros borradores. En lugar de redactar, verificar y publicar en una sola sentada de tres horas, separa el trabajo en tres bloques breves: el primer día fija alcance y fuentes verificadas; el segundo audita hechos, recorta relleno y ajusta voz editorial antes de mover la pieza a in_review; el tercero revisa imagen, metadatos y enlaces ya descansado y decide si autoriza la publicación o devuelve el texto a draft. El tiempo total suele ser similar, pero la detección de errores mejora de forma sensible porque desaparece la lectura en piloto automático.',
    },
    {
      type: 'heading',
      level: 2,
      id: 'preguntas-frecuentes',
      text: 'Preguntas frecuentes sobre la revisión humana de textos con IA',
    },
    {
      type: 'heading',
      level: 3,
      id: 'faq-una-sola-persona',
      text: '¿Cómo aplicar este flujo si trabaja una sola persona?',
    },
    {
      type: 'paragraph',
      text: 'No hace falta un equipo grande para separar roles. Basta con separar momentos: redactar con asistencia en una sesión y auditar con mentalidad de revisor externo en otra posterior, apoyándose siempre en una lista de verificación escrita y en un registro claro de estados antes de publicar.',
    },
    {
      type: 'heading',
      level: 3,
      id: 'faq-declarar-uso-ia',
      text: '¿Conviene marcar internamente o comunicar el uso de asistencia de IA?',
    },
    {
      type: 'paragraph',
      text: 'Mantener el registro interno (por ejemplo, mediante un indicador técnico de asistencia de IA y la fecha de revisión humana) resulta siempre recomendable para la trazabilidad y el control de calidad. De cara al lector, aporta transparencia cuando el uso de automatización sea relevante para comprender cómo se elaboró o verificó una pieza.',
    },
    {
      type: 'heading',
      level: 3,
      id: 'faq-ahorro-de-tiempo',
      text: '¿Un protocolo con cuatro compuertas no anula la productividad de la IA?',
    },
    {
      type: 'paragraph',
      text: 'Solo parece lento cuando se compara con publicar sin revisar. Frente a corregir un error público, perder credibilidad ante la audiencia o reescribir un archivo completo lleno de textos vacíos, invertir unos minutos ordenados en cada compuerta es lo que convierte el ahorro inicial de borrador en productividad real y sostenible.',
    },
    {
      type: 'heading',
      level: 2,
      id: 'conclusion-responsabilidad-humana',
      text: 'La velocidad es útil cuando la compuerta final sigue siendo humana',
    },
    {
      type: 'paragraph',
      text: 'La diferencia entre un sitio que acumula textos intercambiables y un activo editorial confiable no está en la herramienta que redactó el primer borrador, sino en la disciplina con la que se verifica, se recorta y se aprueba antes de salir a la luz.',
    },
    {
      type: 'paragraph',
      text: 'Como paso inmediato, elige tu próximo borrador asistido y separa en dos sesiones distintas la comprobación de hechos y la edición de claridad. Comprobarás pronto qué afirmaciones habrían pasado inadvertidas en una lectura única y cuánta calidad gana el proyecto cuando el criterio humano conserva la última palabra.',
    },
  ],
};

export default article;
