import type { BlogArticle } from '../../types.ts';

const article: BlogArticle = {
  id: 'art-contenidos-001',
  slug: 'estrategia-de-contenidos-para-un-blog-desde-cero',
  path: '/blog/articulo/estrategia-de-contenidos-para-un-blog-desde-cero/',
  categoryId: 'cat-contenidos-blogging-seo',
  categorySlug: 'contenidos-blogging-y-seo',
  title: 'Cómo crear una estrategia de contenidos para un blog desde cero: guía práctica y editorial',
  subtitle:
    'Organiza pilares temáticos, intención de búsqueda y ritmo de publicación para convertir artículos sueltos en un archivo útil y coherente.',
  excerpt:
    'Un método paso a paso para definir qué publicar en un blog nuevo, estructurar temas sin solapamientos y sostener un calendario realista con criterio editorial y SEO.',
  author: {
    id: 'francisco-gonzalez',
    name: 'Francisco González',
    role: 'Editor y autor en FG Perspectiva',
    url: '/sobre-fg-perspectiva/',
  },
  status: 'published',
  createdAt: '2026-12-27T21:25:45Z',
  updatedAt: '2026-12-27T21:31:42Z',
  publishedAt: '2026-12-27T21:31:42Z',
  reviewedAt: '2026-12-27T21:31:42Z',
  reviewedBy: 'Editor FG Perspectiva',
  readingTimeMinutes: 9,
  tags: [
    'estrategia de contenidos',
    'blogging',
    'seo',
    'plan editorial',
    'calendario editorial',
  ],
  featured: false,
  coverImage: {
    url: '/images/blog/estrategia-de-contenidos-para-un-blog-desde-cero.jpg',
    alt: 'Tres carpetas encuadernadas en verde bosque, salvia y nogal conectadas mediante hilos de lino y alfileres de latón a tarjetas de archivo sobre mesa de lino claro, representando los pilares de una estrategia de contenidos para un blog',
    width: 1376,
    height: 768,
    caption: 'Pilares temáticos conectados a piezas de apoyo: base de una estrategia editorial ordenada.',
  },
  relatedArticleSlugs: ['como-disenar-un-proyecto-digital-desde-cero'],
  aiAssisted: true,
  seo: {
    title: 'Estrategia de contenidos para un blog desde cero | FG Perspectiva',
    description:
      'Aprende a crear una estrategia de contenidos para un blog desde cero: pilares temáticos, intención de búsqueda, calendario realista y control de calidad.',
    ogImage:
      'https://fgperspectiva.vercel.app/images/blog/estrategia-de-contenidos-para-un-blog-desde-cero.jpg',
    ogImageAlt:
      'Tres pilares editoriales en verde bosque, salvia y nogal conectados con tarjetas de contenido sobre mesa de lino',
    twitterImage:
      'https://fgperspectiva.vercel.app/images/blog/estrategia-de-contenidos-para-un-blog-desde-cero.jpg',
    twitterImageAlt:
      'Tres pilares editoriales en verde bosque, salvia y nogal conectados con tarjetas de contenido sobre mesa de lino',
  },
  content: [
    {
      type: 'paragraph',
      text: 'Abrir un blog y redactar los primeros artículos suele resultar más sencillo que sostenerlo seis meses después. Cuando el impulso inicial se agota, muchos proyectos se reducen a una lista de temas improvisados que no se refuerzan entre sí, repiten ideas parecidas y dejan al lector sin un camino claro para seguir leyendo. Una estrategia de contenidos para blog resuelve exactamente ese problema antes de empezar a llenar el archivo.',
    },
    {
      type: 'paragraph',
      text: 'Partimos de que la base general del proyecto digital ya está definida: qué problema aborda y cuál es su activo principal. Aquí bajamos directamente a la capa editorial para decidir qué temas cubrir, en qué orden publicarlos, qué intención responde cada artículo y cómo mantener el archivo con criterio a lo largo del tiempo.',
    },
    {
      type: 'heading',
      level: 2,
      id: 'que-es-y-que-no-es-una-estrategia-de-contenidos',
      text: 'Qué es (y qué no es) una estrategia de contenidos para un blog',
    },
    {
      type: 'paragraph',
      text: 'En el día a día suelen mezclarse tres documentos que cumplen funciones distintas. Confundirlos lleva a creer que se tiene una estrategia cuando en realidad solo hay un calendario lleno de títulos provisionales.',
    },
    {
      type: 'list',
      style: 'unordered',
      items: [
        'Estrategia de contenidos: define el propósito del blog, el lector prioritario, los límites temáticos, el enfoque editorial y las reglas que deciden qué merece publicarse y qué queda fuera.',
        'Plan editorial: traduce esa estrategia en pilares temáticos, formatos, ángulos diferenciados, objetivos por pieza y relación entre artículos para evitar solapamientos.',
        'Calendario editorial: asigna fechas, estados de trabajo y responsables a cada pieza concreta dentro de la capacidad real de producción.',
      ],
    },
    {
      type: 'paragraph',
      text: 'Invertir ese orden sale caro. Un calendario sin estrategia obliga a inventar un tema nuevo cada semana; un calendario apoyado en un plan editorial claro convierte cada artículo en una pieza más de un conjunto reconocible.',
    },
    {
      type: 'heading',
      level: 2,
      id: 'papel-del-blog-y-lector',
      text: 'Definir el papel del blog y a quién se dirige',
    },
    {
      type: 'heading',
      level: 3,
      id: 'objetivo-del-blog-en-el-ecosistema',
      text: 'El objetivo del blog dentro del ecosistema digital',
    },
    {
      type: 'paragraph',
      text: 'No todos los blogs existen para lo mismo. Algunos actúan como biblioteca de referencia para captar búsquedas orgánicas y demostrar criterio técnico; otros educan al lector antes de presentar un libro, una consultoría o un producto digital; otros combinan análisis propio con seguimiento de un sector concreto. Decidir esa función principal evita mezclar piezas sin coherencia.',
    },
    {
      type: 'paragraph',
      text: 'Si el blog busca atraer tráfico cualificado hacia recursos propios, los artículos deben resolver dudas prácticas que conecten de forma natural con esos recursos. Si funciona como espacio de criterio editorial, conviene priorizar profundidad, marcos explicativos y análisis duraderos antes que noticias efímeras que caducan a las dos semanas.',
      segments: [
        {
          type: 'text',
          text: 'Si el blog busca ',
        },
        {
          type: 'link',
          id: 'lnk-contenidos-marketing-01',
          anchorText: 'atraer tráfico cualificado',
          targetPath: '/blog/articulo/que-es-el-marketing-digital/',
          relationType: 'editorial_contextual',
          ariaLabel: 'Ir al artículo Qué es el marketing digital y cómo funciona dentro de un proyecto online',
        },
        {
          type: 'text',
          text: ' hacia recursos propios, los artículos deben resolver dudas prácticas que conecten de forma natural con esos recursos. Si funciona como espacio de criterio editorial, conviene priorizar profundidad, marcos explicativos y análisis duraderos antes que noticias efímeras que caducan a las dos semanas.',
        },
      ],
    },
    {
      type: 'heading',
      level: 3,
      id: 'perfil-del-lector-y-nivel',
      text: 'Perfil del lector, nivel de conocimiento y problemas recurrentes',
    },
    {
      type: 'paragraph',
      text: 'En lugar de describir un lector genérico mediante edad o datos demográficos, resulta más útil responder tres preguntas concretas: qué intenta resolver cuando llega al blog, qué nivel de experiencia previa trae y qué obstáculos le impiden avanzar. Una misma temática cambia por completo según el punto de partida del lector.',
    },
    {
      type: 'paragraph',
      text: 'Quien empieza desde cero agradece definiciones limpias, secuencia paso a paso y ejemplos sencillos. Quien ya gestiona un proyecto busca criterios de diagnóstico, errores menos obvios y formas de afinar procesos existentes. Intentar hablar al mismo nivel a ambos perfiles en un solo texto suele dejar cortos a los dos.',
    },
    {
      type: 'heading',
      level: 2,
      id: 'pilares-tematicos-y-lineas-editoriales',
      text: 'Organizar el blog en pilares temáticos y líneas editoriales',
    },
    {
      type: 'paragraph',
      text: 'Un archivo temático ordenado ayuda por partida doble: permite al lector orientarse en segundos y transmite a los buscadores qué áreas domina realmente el sitio. En la fase inicial no hace falta una taxonomía extensa; lo que importa es que cada categoría tenga un contorno preciso.',
    },
    {
      type: 'heading',
      level: 3,
      id: 'como-elegir-entre-tres-y-cinco-pilares',
      text: 'Cómo elegir entre 3 y 5 pilares sin dispersar el enfoque',
    },
    {
      type: 'paragraph',
      text: 'Para la mayoría de blogs independientes, entre tres y cinco pilares temáticos ofrecen el equilibrio adecuado. Con menos de tres, el enfoque corre el riesgo de quedarse estrecho; con más de seis, las categorías tardan demasiado en acumular masa crítica y terminan llenas de huecos vacíos.',
    },
    {
      type: 'paragraph',
      text: 'Un buen pilar cumple dos requisitos: puede sostener al menos diez o doce artículos distintos sin repetirse y responde a una preocupación real y estable del lector. Cuando una idea no encaja con claridad en ninguno de los pilares definidos, suele ser señal de que conviene descartarla o guardarla para una etapa futura.',
    },
    {
      type: 'heading',
      level: 3,
      id: 'paginas-pilar-y-articulos-de-desarrollo',
      text: 'Relación entre guías pilar, artículos de desarrollo y piezas de apoyo',
    },
    {
      type: 'paragraph',
      text: 'Dentro de cada pilar no todos los textos desempeñan el mismo papel. Una guía pilar ofrece la vista panorámica del tema y sirve como puerta de entrada principal; los artículos de desarrollo profundizan en subtemas específicos que merecen explicación propia; y las piezas de apoyo resuelven comparaciones concretas, dudas puntuales o listas de verificación.',
    },
    {
      type: 'quote',
      text: 'Un blog sólido no se mide por cuántos artículos acumula, sino por lo fácil que resulta conectar sus piezas para resolver un problema completo.',
    },
    {
      type: 'paragraph',
      text: 'Pensar en relaciones desde el inicio —en lugar de en publicaciones aisladas— facilita el enlazado interno natural y evita escribir dos artículos distintos que terminan respondiendo la misma pregunta con otro título.',
    },
    {
      type: 'heading',
      level: 2,
      id: 'investigar-intenciones-de-busqueda',
      text: 'Investigar intenciones de búsqueda antes de redactar',
    },
    {
      type: 'paragraph',
      text: 'La documentación oficial de Google Search Central sobre creación de contenido útil, fiable y pensado para las personas insiste en un principio claro: priorizar lo que resuelve de verdad la necesidad del lector frente a los textos creados solo para atraer clics desde el buscador. En la práctica, eso empieza por identificar correctamente la intención detrás de cada tema.',
    },
    {
      type: 'heading',
      level: 3,
      id: 'tipos-de-intencion',
      text: 'Tipos de intención y qué formato exige cada una',
    },
    {
      type: 'list',
      style: 'unordered',
      items: [
        'Informativa: el lector quiere comprender un concepto o aprender a realizar un proceso. Pide guías claras, explicaciones progresivas y ejemplos útiles.',
        'Comparativa o de investigación comercial: evalúa alternativas antes de decidir. Necesita criterios objetivos, ventajas, limitaciones y escenarios de uso.',
        'De navegación: busca un recurso, marca o página concreta. Suele cubrirse con páginas estructurales bien identificadas, no con artículos de relleno.',
        'Transaccional: está listo para adquirir un producto o contratar un servicio. Corresponde a fichas comerciales o páginas de oferta, separadas del artículo informativo.',
      ],
    },
    {
      type: 'paragraph',
      text: 'Antes de escribir un artículo, formula en una sola frase qué espera haber resuelto el lector al terminarlo. Si el propio enfoque del texto contradice esa intención —por ejemplo, convertir una guía práctica en un discurso de venta—, el lector abandonará la página aunque el título haya conseguido el clic.',
    },
    {
      type: 'heading',
      level: 3,
      id: 'criterios-para-priorizar-temas',
      text: 'Criterios para priorizar temas sin depender únicamente del volumen',
    },
    {
      type: 'paragraph',
      text: 'En un blog que arranca, perseguir solo términos con mucho volumen suele ser una mala apuesta: generan competencia alta y no siempre atraen al lector adecuado. Resulta más eficaz evaluar cada tema con cuatro criterios sencillos: afinidad con el propósito del blog, utilidad práctica para el lector, posibilidad de aportar una perspectiva propia o un ejemplo bien trabajado, y encaje natural dentro de uno de los pilares.',
    },
    {
      type: 'paragraph',
      text: 'Si además no dispones todavía de datos propios en Google Search Console, asume las palabras clave iniciales como hipótesis editoriales que irás contrastando con impresiones, consultas reales y preguntas de los lectores.',
    },
    {
      type: 'heading',
      level: 2,
      id: 'ejemplo-ilustrativo-arquitectura',
      text: 'Ejemplo ilustrativo: mapa inicial de contenidos para un blog nuevo',
    },
    {
      type: 'paragraph',
      text: 'Para aterrizar estos conceptos, veamos un escenario ilustrativo (no corresponde a un caso real documentado). Supongamos un blog independiente dedicado a la organización del trabajo para profesionales autónomos que deciden dejar de improvisar sus semanas.',
    },
    {
      type: 'callout',
      title: 'Tres pilares y diez piezas iniciales sin solapamiento',
      text: 'Pilar 1 — Sistemas de tareas y foco: (1) Guía pilar sobre cómo organizar la semana sin saturar el calendario; (2) Diferencia entre gestión de proyectos y listas diarias; (3) Cómo diseñar una revisión semanal de treinta minutos. Pilar 2 — Archivo y gestión del conocimiento: (4) Guía pilar sobre estructura de carpetas y notas reutilizables; (5) Criterios para decidir qué información guardar y qué descartar; (6) Cómo documentar procesos repetitivos para no empezar de cero. Pilar 3 — Operativa con clientes y entregas: (7) Guía pilar sobre flujo de trabajo desde la propuesta hasta la entrega; (8) Cómo preparar un resumen de alcance que evite malentendidos; (9) Control sencillo de plazos sin herramientas complejas; (10) Revisión trimestral del sistema para detectar cuellos de botella.',
    },
    {
      type: 'paragraph',
      text: 'Fíjate en dos detalles de ese mapa. Primero, ninguna pieza compite con otra por la misma intención: cada título responde una pregunta distinta. Segundo, todas las guías pilar pueden enlazar hacia sus artículos de desarrollo y conectar también de forma transversal con piezas vecinas, formando una red comprensible desde el primer trimestre.',
    },
    {
      type: 'heading',
      level: 2,
      id: 'calendario-editorial-sostenible',
      text: 'Pasar de la estrategia al calendario editorial sostenible',
    },
    {
      type: 'heading',
      level: 3,
      id: 'capacidad-real-frente-a-frecuencia-ideal',
      text: 'Capacidad real frente a frecuencia ideal',
    },
    {
      type: 'paragraph',
      text: 'Publicar cuatro veces por semana suena ambicioso hasta que el resto del trabajo reclama atención y la calidad cae en picado. Para una persona que investiga, redacta, edita y maqueta en solitario, un artículo bien trabajado cada semana o dos piezas sólidas al mes suelen producir un archivo mucho más valioso que veinte textos apresurados.',
    },
    {
      type: 'paragraph',
      text: 'El criterio práctico es elegir una cadencia que puedas cumplir incluso en una semana complicada. La constancia con buen estándar editorial construye confianza; las rachas intensas seguidas de meses de silencio dificultan el mantenimiento del proyecto.',
    },
    {
      type: 'heading',
      level: 3,
      id: 'flujo-minimo-por-articulo',
      text: 'Flujo mínimo por artículo',
    },
    {
      type: 'paragraph',
      text: 'Separar la producción en etapas —incluso cuando se utiliza inteligencia artificial generativa con revisión humana para esquemas o borradores de trabajo— evita bloquearse frente a la pantalla en blanco y mantiene un estándar homogéneo en todo el archivo:',
      segments: [
        {
          type: 'text',
          text: 'Separar la producción en etapas —incluso cuando se utiliza ',
        },
        {
          type: 'link',
          id: 'lnk-contenidos-ia-01',
          anchorText: 'inteligencia artificial generativa con revisión humana',
          targetPath: '/blog/articulo/que-es-la-inteligencia-artificial-generativa/',
          relationType: 'editorial_contextual',
          ariaLabel: 'Ir al artículo Qué es la inteligencia artificial generativa y cómo está transformando el trabajo digital',
        },
        {
          type: 'text',
          text: ' para esquemas o borradores de trabajo— evita bloquearse frente a la pantalla en blanco y mantiene un estándar homogéneo en todo el archivo:',
        },
      ],
    },
    {
      type: 'list',
      style: 'ordered',
      items: [
        'Análisis previo: validar la intención de búsqueda, comprobar que no duplica otro artículo del blog y definir el ángulo concreto.',
        'Esquema y verificación: ordenar encabezados H2 y H3 y contrastar datos, referencias o definiciones antes de redactar.',
        'Redacción centrada en utilidad: desarrollar explicaciones claras, ejemplos ilustrativos cuando aporten valor y párrafos directos.',
        'Revisión editorial y SEO: eliminar repeticiones, comprobar jerarquía de títulos, metadatos, slug, extracto y legibilidad.',
        'Publicación y seguimiento: incorporar recursos visuales coherentes, enlazar con piezas relacionadas y anotar fecha de próxima revisión.',
      ],
    },
    {
      type: 'heading',
      level: 2,
      id: 'enlazado-interno-y-mantenimiento',
      text: 'Enlazado interno, control de calidad y mantenimiento del archivo',
    },
    {
      type: 'paragraph',
      text: 'Una estrategia de contenidos no termina el día de publicación. La misma guía de Google Search Central recuerda que la evaluación de utilidad tiene alcance global sobre el sitio: acumular muchos artículos superficiales o duplicados puede perjudicar la percepción general del dominio, incluso si algunas piezas están bien resueltas.',
    },
    {
      type: 'paragraph',
      text: 'Por eso conviene mantener un inventario sencillo —aunque sea una hoja de cálculo o el propio índice del repositorio— con título, URL, pilar, intención principal, palabra clave hipótesis y fecha de última revisión. Antes de aprobar un tema nuevo, basta consultar ese listado para detectar posibles canibalizaciones. Si quieres profundizar en la configuración técnica, editorial y de posicionamiento de un blog, puedes apoyarte en Cómo crear un Blog optimizado, dentro de la biblioteca de FG Perspectiva.',
      segments: [
        {
          type: 'text',
          text: 'Por eso conviene mantener un inventario sencillo —aunque sea una hoja de cálculo o el propio índice del repositorio— con título, URL, pilar, intención principal, palabra clave hipótesis y fecha de última revisión. Antes de aprobar un tema nuevo, basta consultar ese listado para detectar posibles canibalizaciones. Si quieres profundizar en la configuración técnica, editorial y de posicionamiento de un blog, puedes apoyarte en ',
        },
        {
          type: 'link',
          id: 'lnk-contenidos-blogbook-01',
          anchorText: 'Cómo crear un Blog optimizado',
          targetPath: '/como-crear-un-blog-optimizado/',
          relationType: 'commercial_bridge',
          ariaLabel: 'Ir al libro Cómo crear un Blog optimizado en la Biblioteca de FG Perspectiva',
        },
        {
          type: 'text',
          text: ', dentro de la biblioteca de FG Perspectiva.',
        },
      ],
    },
    {
      type: 'list',
      style: 'unordered',
      items: [
        'Enlaza por utilidad real: conecta cada artículo nuevo con su guía pilar y con una o dos piezas complementarias cuando amplíen la respuesta al lector.',
        'Evita duplicar ángulos: si un tema ya existe, amplía y mejora el artículo original antes de crear un segundo texto casi igual.',
        'Programa una revisión trimestral: detecta datos desactualizados, preguntas nuevas que hayan surgido y secciones que puedan explicarse con mayor claridad.',
        'Asegura autoría y transparencia: indica con claridad quién escribe, qué criterio respalda el contenido y cuándo ha sido revisado.',
      ],
    },
    {
      type: 'heading',
      level: 2,
      id: 'errores-frecuentes-al-planificar',
      text: 'Errores frecuentes al planificar los contenidos de un blog nuevo',
    },
    {
      type: 'list',
      style: 'unordered',
      items: [
        'Perseguir temas sueltos por tendencia: atraen atención pasajera, pero rara vez refuerzan el núcleo temático ni sirven a la audiencia estable.',
        'Copiar el calendario de un competidor consolidado: un sitio veterano cubre nichos secundarios y comparativas avanzadas que no siempre tienen sentido al empezar.',
        'Escribir para el buscador olvidando al lector: forzar repeticiones de palabras clave, alargar introducciones o rellenar secciones vuelve el texto mecánico y difícil de leer.',
        'Publicar sin revisar el conjunto: no volver nunca sobre artículos antiguos convierte el archivo en un depósito irregular en lugar de un recurso fiable.',
        'Medir solo visitas totales: en fases tempranas aporta más información comprobar qué temas responden consultas reales y qué páginas llevan al lector hacia otras piezas útiles.',
      ],
    },
    {
      type: 'heading',
      level: 2,
      id: 'conclusion-archivo-que-gana-utilidad',
      text: 'Construir un archivo que gane utilidad con el tiempo',
    },
    {
      type: 'paragraph',
      text: 'Una estrategia de contenidos para un blog no necesita plantillas complejas ni previsiones a dos años vista. Necesita unos límites claros, pocos pilares bien definidos, respeto por la intención real del lector y un ritmo de publicación que permita cuidar cada texto antes de sacarlo a la luz.',
    },
    {
      type: 'paragraph',
      text: 'Si estás empezando, el paso más práctico es redactar una sola página de criterios: propósito del blog, perfil del lector, tres pilares temáticos y los primeros nueve temas sin solapamiento. A partir de ahí, cada artículo deja de ser un esfuerzo aislado y empieza a sumar dentro de un archivo editorial con valor propio.',
    },
  ],
};

export default article;
