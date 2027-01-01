import type { BlogArticle } from '../../types.ts';

const article: BlogArticle = {
  id: 'art-estrategia-001',
  slug: 'como-disenar-un-proyecto-digital-desde-cero',
  path: '/blog/articulo/como-disenar-un-proyecto-digital-desde-cero/',
  categoryId: 'cat-estrategia-arquitectura-digital',
  categorySlug: 'estrategia-y-arquitectura-digital',
  title: 'Cómo diseñar un proyecto digital desde cero: de la idea a una estructura viable',
  subtitle:
    'Antes de elegir dominio, herramientas o calendario de publicación, conviene responder cinco decisiones que convierten una intuición en un activo operable.',
  excerpt:
    'Marco práctico para diseñar un proyecto digital desde cero: propuesta de valor, validación previa, MVP, hoja de ruta de 90 días y estructura viable.',
  author: {
    id: 'francisco-gonzalez',
    name: 'Francisco González',
    role: 'Editor y autor en FG Perspectiva',
    url: '/sobre-fg-perspectiva/',
  },
  status: 'published',
  createdAt: '2026-12-27T21:09:05Z',
  updatedAt: '2027-01-01T14:21:00Z',
  publishedAt: '2026-12-27T21:17:53Z',
  reviewedAt: '2026-12-27T21:17:53Z',
  reviewedBy: 'Editor FG Perspectiva',
  readingTimeMinutes: 14,
  tags: [
    'estrategia digital',
    'diseño de proyectos digitales',
    'arquitectura digital',
    'planificación',
    'activos digitales',
  ],
  featured: false,
  coverImage: {
    url: '/images/blog/como-disenar-un-proyecto-digital-desde-cero.jpg',
    alt: 'Estructura modular de bloques conectados sobre planos arquitectónicos representando el diseño de un proyecto digital',
    width: 1376,
    height: 768,
    caption: 'De piezas sueltas a una estructura conectada: diseño por capas de un proyecto digital.',
  },
  relatedArticleSlugs: ['piloto-arquitectura-de-un-proyecto-digital'],
  aiAssisted: true,
  seo: {
    title: 'Cómo diseñar un proyecto digital desde cero | FG Perspectiva',
    description:
      'Diseña un proyecto digital desde cero: propuesta de valor, validación previa, MVP, hoja de ruta y arquitectura mínima viable sin dispersión.',
    ogImage:
      'https://fgperspectiva.vercel.app/images/blog/como-disenar-un-proyecto-digital-desde-cero.jpg',
    ogImageAlt:
      'Estructura modular de bloques conectados sobre planos arquitectónicos representando el diseño de un proyecto digital',
    twitterImage:
      'https://fgperspectiva.vercel.app/images/blog/como-disenar-un-proyecto-digital-desde-cero.jpg',
    twitterImageAlt:
      'Estructura modular de bloques conectados sobre planos arquitectónicos representando el diseño de un proyecto digital',
  },
  content: [
    {
      type: 'paragraph',
      text: 'Casi todos los proyectos digitales nacen en el orden equivocado. Primero aparece una idea atractiva y enseguida se compra un dominio o se abre una cuenta en redes sociales. Semanas después, se intenta averiguar para qué sirve exactamente todo lo construido. Ese atajo da sensación de avance al principio, pero suele terminar en páginas sueltas, esfuerzos duplicados y una falta de dirección difícil de corregir.',
    },
    {
      type: 'paragraph',
      text: 'Diseñar un proyecto digital antes de ejecutarlo no consiste en redactar un documento largo que nadie volverá a abrir. Consiste en definir con claridad qué problema aborda, dónde reside su valor principal y cómo se relacionan sus piezas. También fija cuál es la estructura mínima para empezar con criterio y crecer sin rehacerlo todo cada pocos meses.',
    },
    {
      type: 'heading',
      level: 2,
      id: 'por-que-fallan-antes-de-construir',
      text: 'Por qué tantos proyectos digitales fallan antes de empezar a construir',
    },
    {
      type: 'paragraph',
      text: 'Cuando un proyecto se estanca a los pocos meses, la causa rara vez es una mala elección de tipografía o la falta de una herramienta sofisticada. Lo habitual es un fallo de diseño previo que permanece invisible mientras dura el entusiasmo inicial.',
    },
    {
      type: 'heading',
      level: 3,
      id: 'confundir-idea-o-herramienta-con-proyecto',
      text: 'Confundir una idea o una herramienta con un proyecto',
    },
    {
      type: 'paragraph',
      text: 'Una temática («hablar de productividad»), un formato («crear un boletín») o una plataforma («lanzar un canal de vídeo») son ingredientes válidos, pero ninguno constituye por sí solo una estructura viable. Sin relación clara entre tu conocimiento, la necesidad concreta de quien lee y el espacio donde ese valor permanece, la actividad se reduce a publicar piezas aisladas.',
    },
    {
      type: 'paragraph',
      text: 'Este enfoque también explica la fatiga tecnológica: se cambia de plataforma esperando que la nueva herramienta aporte la claridad que en realidad faltaba en el planteamiento estratégico.',
    },
    {
      type: 'heading',
      level: 3,
      id: 'canales-prestados-sin-activo-propio',
      text: 'Empezar por canales prestados sin un activo propio',
    },
    {
      type: 'paragraph',
      text: 'Redes sociales, directorios o plataformas de terceros facilitan el descubrimiento y el contacto inicial con lectores potenciales. Sin embargo, operan con reglas, formatos y distribución que cambian sin previo aviso. Cuando toda la actividad vive únicamente en esos espacios, el proyecto carece de archivo, contexto y control sobre la experiencia de lectura.',
    },
    {
      type: 'paragraph',
      text: 'Un proyecto digital sólido separa desde el principio dos funciones distintas. Los canales de distribución ayudan a llegar a las personas. Los activos propios, en cambio, acumulan los contenidos, la estructura temática, los recursos y la relación directa con la audiencia.',
    },
    {
      type: 'heading',
      level: 2,
      id: 'que-significa-disenar-un-proyecto-digital',
      text: 'Qué significa realmente diseñar un proyecto digital',
    },
    {
      type: 'paragraph',
      text: 'Conviene diferenciar tres formas de arrancar una iniciativa online. La improvisación táctica reacciona a cada ocurrencia sobre la marcha y produce piezas desconectadas. La planificación rígida intenta prever cada detalle a dos años vista y se rompe ante el primer contacto con lectores reales. El diseño estructural ocupa el punto intermedio: establece una arquitectura coherente y ligera, suficientemente clara para guiar decisiones diarias y suficientemente flexible para evolucionar con evidencia.',
      segments: [
        {
          type: 'text',
          text: 'Conviene diferenciar tres formas de arrancar una iniciativa online. La improvisación táctica reacciona a cada ocurrencia sobre la marcha y produce piezas desconectadas. La planificación rígida intenta prever cada detalle a dos años vista y se rompe ante el primer contacto con lectores reales. El diseño estructural ocupa el punto intermedio: establece una ',
        },
        {
          type: 'link',
          id: 'lnk-estrategia-sistemas-01',
          anchorText: 'arquitectura coherente y ligera',
          targetPath: '/sistemas-digitales/',
          relationType: 'commercial_bridge',
          ariaLabel: 'Ir a Sistemas Digitales: cómo conectar conocimientos, procesos y activos en una estructura coherente',
        },
        {
          type: 'text',
          text: ', suficientemente clara para guiar decisiones diarias y suficientemente flexible para evolucionar con evidencia.',
        },
      ],
    },
    {
      type: 'quote',
      text: 'Una buena arquitectura digital no pretende anticiparlo todo; pretende que cada nueva pieza que creas tenga un lugar lógico dentro del conjunto.',
    },
    {
      type: 'paragraph',
      text: 'En la práctica, diseñar bien significa alinear cuatro eslabones en secuencia. La estrategia define qué problema resuelves, para quién y con qué objetivo. La estructura traduce ese criterio en un activo central y una jerarquía clara. La ejecución decide qué se construye ahora y qué espera a la evidencia. Con el tiempo, esa disciplina transforma esfuerzos puntuales en activos digitales acumulativos.',
    },
    {
      type: 'heading',
      level: 3,
      id: 'comparativa-enfoques-arranque',
      text: 'Comparativa: improvisación, planificación rígida y diseño estructural',
    },
    {
      type: 'paragraph',
      text: 'Esta comparativa resume cómo cambia cada decisión clave según el enfoque adoptado al arrancar:',
    },
    {
      type: 'list',
      style: 'unordered',
      items: [
        'Punto de partida — Improvisación táctica: una ocurrencia o herramienta de moda. Planificación rígida: un documento exhaustivo lleno de supuestos no comprobados. Diseño estructural: un problema concreto y una hipótesis clara.',
        'Gestión del riesgo — Improvisación táctica: dispersión de tiempo sin aprendizaje ordenado. Planificación rígida: parálisis o sobrecoste antes de probar demanda. Diseño estructural: pruebas acotadas antes de comprometer recursos grandes.',
        'Capacidad de adaptación — Improvisación táctica: cambia de rumbo cada semana sin criterio. Planificación rígida: resiste el cambio aunque fallen las premisas. Diseño estructural: ajusta piezas puntuales sin rehacer la base.',
        'Efecto sobre activos digitales — Improvisación táctica: contenidos sueltos y poco reutilizables. Planificación rígida: retraso indefinido del primer activo operativo. Diseño estructural: archivo coherente donde cada pieza refuerza el conjunto.',
      ],
    },
    {
      type: 'heading',
      level: 2,
      id: 'cinco-decisiones-previas',
      text: 'Las cinco decisiones previas que definen una estructura viable',
    },
    {
      type: 'paragraph',
      text: 'Antes de contratar servicios, abrir perfiles o redactar decenas de contenidos, conviene dejar respondidas por escrito cinco decisiones básicas. Si una respuesta es vaga, el problema aparecerá multiplicado cuando el proyecto crezca.',
    },
    {
      type: 'heading',
      level: 3,
      id: 'problema-y-lector',
      text: '1. El problema concreto y el tipo de lector o usuario',
    },
    {
      type: 'paragraph',
      text: 'Definir el público por edad o profesión suele servir de poco. Resulta mucho más útil describir la situación concreta en la que se encuentra la persona cuando busca ayuda: qué intenta resolver, qué ha probado ya, qué dudas le frenan y qué nivel de experiencia previa posee.',
    },
    {
      type: 'paragraph',
      text: 'Un proyecto dirigido a quien empieza desde cero necesita orden conceptual y ejemplos básicos. Uno pensado para profesionales en activo requiere profundidad técnica, criterios de comparación y marcos de decisión. Intentar hablar a la vez a ambos perfiles suele diluir el mensaje.',
    },
    {
      type: 'heading',
      level: 3,
      id: 'resultado-o-propuesta-de-valor',
      text: '2. El resultado y la propuesta de valor que ofrece el proyecto',
    },
    {
      type: 'paragraph',
      text: 'Más allá del tema general, el lector necesita percibir qué cambia tras consultar tus contenidos o recursos. Puede entender un concepto complejo, tomar una decisión con menos incertidumbre, organizar un proceso o construir una pieza concreta. Ese resultado actúa como filtro editorial: cualquier idea que no contribuya a él queda fuera o espera su momento.',
    },
    {
      type: 'paragraph',
      text: 'Conviene formular esa promesa como una propuesta de valor concreta. El enfoque propuesto por Osterwalder y colaboradores ayuda a comprobar el encaje entre las tareas, frustraciones y mejoras buscadas por el usuario y lo que realmente entregas. Si no puedes resumirla en una frase verificable —«ayudo a [perfil concreto] a resolver [problema específico] mediante [enfoque diferenciador]»—, todavía resulta demasiado difusa.',
    },
    {
      type: 'heading',
      level: 3,
      id: 'activo-central',
      text: '3. El activo central: dónde vive el conocimiento o la oferta',
    },
    {
      type: 'paragraph',
      text: 'Todo proyecto digital necesita un núcleo propio donde el trabajo realizado se conserve y gane valor acumulativo. Puede ser un sitio web con un blog organizado por áreas temáticas, una biblioteca de guías prácticas, un catálogo de recursos o una combinación sobria de ambos.',
      segments: [
        {
          type: 'text',
          text: 'Todo proyecto digital necesita un núcleo propio donde el trabajo realizado se conserve y gane valor acumulativo. Puede ser un sitio web con ',
        },
        {
          type: 'link',
          id: 'lnk-estrategia-contenidos-01',
          anchorText: 'un blog organizado por áreas temáticas',
          targetPath: '/blog/articulo/estrategia-de-contenidos-para-un-blog-desde-cero/',
          relationType: 'editorial_contextual',
          ariaLabel: 'Ir al artículo Cómo crear una estrategia de contenidos para un blog desde cero',
        },
        {
          type: 'text',
          text: ', una biblioteca de guías prácticas, un catálogo de recursos o una combinación sobria de ambos.',
        },
      ],
    },
    {
      type: 'paragraph',
      text: 'Elegir un único activo central al principio evita repartir la energía entre tres frentes simultáneos. Lo esencial es una taxonomía clara, URLs estables y una navegación intuitiva. Como subraya la guía de arquitectura de la información de Nielsen Norman Group, organizar y etiquetar bien el contenido determina si el lector logra orientarse y encontrar valor sin fricción.',
    },
    {
      type: 'heading',
      level: 3,
      id: 'canales-descubrimiento-y-audiencia',
      text: '4. Los canales de descubrimiento y la relación con la audiencia',
    },
    {
      type: 'paragraph',
      text: 'Una vez definido el centro, se decide cómo llegará la gente y cómo mantendrá el vínculo. El posicionamiento orgánico en buscadores aporta descubrimiento continuo para contenidos que resuelven búsquedas específicas. Un boletín o lista de correo sostiene una relación directa sin depender de algoritmos. Las redes sociales sirven como altavoz y laboratorio de conversación.',
    },
    {
      type: 'paragraph',
      text: 'En la etapa inicial conviene elegir un canal principal de descubrimiento y, como mucho, un mecanismo sencillo de retención. Añadir cuatro redes desde el primer día solo multiplica la fricción operativa.',
    },
    {
      type: 'heading',
      level: 3,
      id: 'mecanismo-de-sostenibilidad',
      text: '5. El mecanismo de sostenibilidad: tiempo, recursos y monetización futura',
    },
    {
      type: 'paragraph',
      text: 'Incluso un proyecto que todavía no vende necesita pensar en su sostenibilidad. Existen dos dimensiones distintas. La operativa define cuántas horas reales a la semana puedes sostener sin abandonar a las cuatro semanas. La económica analiza cómo podrá mantenerse o generar ingresos cuando exista un archivo sólido y audiencia.',
    },
    {
      type: 'paragraph',
      text: 'Integrar esta pregunta desde el diseño evita callejones sin salida. Por ejemplo, impide construir durante meses un tráfico desconectado de un modelo de negocio online coherente. Ya sea un servicio, un infoproducto o una recomendación seleccionada, la continuidad debe resultar lógica para el lector.',
      segments: [
        {
          type: 'text',
          text: 'Integrar esta pregunta desde el diseño evita callejones sin salida. Por ejemplo, impide construir durante meses un tráfico desconectado de ',
        },
        {
          type: 'link',
          id: 'lnk-estrategia-monetizacion-01',
          anchorText: 'un modelo de negocio online coherente',
          targetPath: '/blog/articulo/modelos-de-negocio-online/',
          relationType: 'editorial_contextual',
          ariaLabel: 'Ir al artículo Qué modelos de negocio online existen y cómo funcionan sus principales diferencias',
        },
        {
          type: 'text',
          text: '. Ya sea un servicio, un infoproducto o una recomendación seleccionada, la continuidad debe resultar lógica para el lector.',
        },
      ],
    },
    {
      type: 'heading',
      level: 2,
      id: 'validacion-prototipo-y-mvp',
      text: 'Validación previa, prototipo y MVP en un proyecto independiente',
    },
    {
      type: 'paragraph',
      text: 'Definir la estructura en papel reduce ambigüedad, pero todavía no demuestra que la necesidad sea prioritaria para personas reales. Antes de invertir semanas en diseño visual o desarrollo complejo, conviene comprobar la propuesta con pruebas proporcionadas a la etapa del proyecto.',
    },
    {
      type: 'heading',
      level: 3,
      id: 'como-validar-antes-de-construir',
      text: 'Cómo validar una idea antes de invertir semanas en construir',
    },
    {
      type: 'paragraph',
      text: 'La validación previa consiste en buscar evidencia de comportamiento real, no cumplidos. Rob Fitzpatrick advierte en The Mom Test que preguntar «¿te parece una buena idea?» suele generar respuestas amables y falsos positivos. Es mucho más revelador conversar sobre experiencias pasadas: qué hizo la persona la última vez que tuvo ese problema, qué alternativas probó y qué coste en tiempo o dinero asumió.',
    },
    {
      type: 'paragraph',
      text: 'En un proyecto digital independiente, las señales fiables son compromisos concretos y pequeños: responder a una entrevista, leer una guía completa, apuntarse a una lista específica o solicitar acceso anticipado a un recurso. Si nadie muestra fricción real ni interés en dar ese paso, conviene afinar el problema antes de seguir construyendo.',
    },
    {
      type: 'heading',
      level: 3,
      id: 'diferencia-validacion-prototipo-mvp',
      text: 'Diferencia entre validar una propuesta, construir un prototipo y desarrollar un MVP',
    },
    {
      type: 'paragraph',
      text: 'Estos tres conceptos suelen mezclarse y provocan trabajo innecesario. Cumplen objetivos distintos y siguen un orden lógico:',
    },
    {
      type: 'list',
      style: 'unordered',
      items: [
        'Validación de la propuesta: contrasta si el problema existe, es frecuente y merece ser resuelto. Se ejecuta con conversaciones, observación de búsquedas reales o una página sencilla de explicación, antes de fabricar el producto.',
        'Prototipo: maqueta visual o funcional de baja fidelidad que simula cómo funcionará la experiencia. Sirve para detectar dudas de comprensión o recorrido, sin programar toda la lógica definitiva ni publicar una versión final.',
        'MVP (producto mínimo viable): como definió Eric Ries en The Lean Startup, es la versión más sencilla capaz de generar aprendizaje validado con el menor esfuerzo. A diferencia del prototipo, sí se entrega a usuarios reales para comprobar uso, retención o disposición a comprometerse.',
      ],
    },
    {
      type: 'paragraph',
      text: 'En un proyecto digital independiente, un MVP no es una versión incompleta o descuidada. Es un recorte deliberado de alcance: una sola guía fundamental bien resuelta, un servicio piloto acotado o una plantilla operativa funcional. Evita el sobrediseño porque te obliga a aprender de la realidad antes de ampliar categorías, automatizaciones o formatos.',
    },
    {
      type: 'heading',
      level: 2,
      id: 'ejemplo-ilustrativo',
      text: 'Ejemplo ilustrativo: de una idea difusa a una estructura concreta',
    },
    {
      type: 'paragraph',
      text: 'Para ver cómo operan estas cinco decisiones, sirve un escenario ilustrativo (no corresponde a un caso real documentado). Imaginemos a un profesional de la organización de trabajo que desea lanzar un proyecto propio bajo una idea inicial muy amplia: «ayudar a la gente a ser más productiva».',
    },
    {
      type: 'callout',
      title: 'Planteamiento débil frente a planteamiento estructurado',
      text: 'En un enfoque precipitado, abriría perfiles en tres redes, escribiría consejos aleatorios sobre aplicaciones y compraría herramientas de automatización sin saber a quién sirve. Al aplicar las cinco decisiones, el proyecto cambia por completo. Se dirige a profesionales independientes que trabajan solos y pierden horas gestionando clientes, archivos y tareas dispersas. Su propuesta de valor ofrece criterios claros para montar un sistema operativo sencillo. El activo central es un sitio web con guías ordenadas en tres bloques temáticos. El descubrimiento se apoya en búsqueda orgánica y una lista de correo quincenal. Finalmente, la sostenibilidad prevista parte de plantillas propias y una guía práctica de pago.',
    },
    {
      type: 'paragraph',
      text: 'Observa que el cambio no exige más tecnología ni mayor presupuesto. Exige renunciar a la ambigüedad. Al acotar el problema y conectar las piezas entre sí, cada artículo que escriba refuerza el mismo activo central y prepara de forma natural la relación con el lector.',
    },
    {
      type: 'heading',
      level: 2,
      id: 'arquitectura-minima-viable',
      text: 'Arquitectura mínima viable para empezar sin sobrediseñar',
    },
    {
      type: 'paragraph',
      text: 'El extremo opuesto a improvisar es construir una catedral antes de tener un solo lector. Muchos proyectos se retrasan indefinidamente porque intentan integrar áreas privadas, automatizaciones complejas, decenas de categorías o embudos sofisticados desde el primer mes.',
    },
    {
      type: 'heading',
      level: 3,
      id: 'que-construir-y-que-posponer',
      text: 'Qué construir en la primera etapa y qué posponer',
    },
    {
      type: 'paragraph',
      text: 'Para mantener el alcance bajo control, conviene separar con claridad la base imprescindible de las mejoras que solo aportan valor cuando ya existe tracción:',
    },
    {
      type: 'list',
      style: 'unordered',
      items: [
        'Base esencial — Página de presentación clara: explica en segundos propósito, público y enfoque del proyecto.',
        'Base esencial — Taxonomía acotada: entre tres y seis categorías o pilares temáticos bien diferenciados.',
        'Base esencial — Núcleo inicial de contenidos: un conjunto breve de piezas fundamentales que respondan dudas centrales del lector.',
        'Base esencial — Vía limpia de contacto o suscripción: un punto directo y sin fricción para continuar la relación.',
      ],
    },
    {
      type: 'list',
      style: 'unordered',
      items: [
        'Posponer hasta validar demanda — Funcionalidades complejas: automatizaciones avanzadas, áreas de miembros, múltiples idiomas o ecosistemas amplios de productos.',
        'Posponer hasta tener archivo — Ajustes de escala temprana: rediseños estéticos profundos, paneles internos elaborados y expansión a canales secundarios.',
      ],
    },
    {
      type: 'heading',
      level: 3,
      id: 'criterios-listo-para-ejecutar',
      text: 'Criterios para saber si tu estructura está lista para ejecutarse',
    },
    {
      type: 'paragraph',
      text: 'Antes de pasar a la fase de producción, puedes someter tu esquema a una comprobación rápida de coherencia:',
    },
    {
      type: 'list',
      style: 'ordered',
      items: [
        'Puedes explicar en dos frases qué problema aborda el proyecto, para quién existe y cuál es su propuesta de valor.',
        'Cada categoría o sección responde a una necesidad distinta, sin duplicarse ni solaparse.',
        'Queda claro cuál es el activo propio donde permanecerá y crecerá el trabajo.',
        'El plan de publicación cabe cómodamente dentro de tu disponibilidad real durante los próximos tres meses.',
        'La estructura admite crecer añadiendo nuevos contenidos o recursos sin obligarte a cambiar la arquitectura base.',
      ],
    },
    {
      type: 'heading',
      level: 2,
      id: 'hoja-de-ruta-30-90-dias',
      text: 'Hoja de ruta práctica para los primeros 30–90 días',
    },
    {
      type: 'paragraph',
      text: 'Una vez validados el planteamiento y la estructura base, una hoja de ruta trimestral evita dos extremos habituales: la planificación a dos años sin evidencia y la actividad sin rumbo. Divide el arranque en tres tramos con objetivos e hitos verificables:',
    },
    {
      type: 'list',
      style: 'ordered',
      items: [
        'Días 1–30 · Criterio y validación previa — Objetivo: confirmar el problema y cerrar las cinco decisiones fundacionales. Hitos realistas: redactar la propuesta de valor en una página, mantener entre cinco y ocho conversaciones con lectores potenciales y definir la taxonomía inicial antes de construir piezas complejas.',
        'Días 31–60 · Arquitectura mínima y MVP — Objetivo: publicar la primera versión operativa del activo central sin sobrediseñar. Hitos realistas: activar la página de presentación y la vía de suscripción o contacto, publicar entre tres y cinco contenidos fundamentales y lanzar una prueba mínima (recurso, guía o servicio piloto) en el canal principal.',
        'Días 61–90 · Señales iniciales y ajuste — Objetivo: aprender del comportamiento real y consolidar el ritmo sostenible. Hitos realistas: revisar qué temas generan lectura o respuestas reales, ajustar la estructura o el mensaje con evidencia y fijar una cadencia realista de publicación y mantenimiento para el trimestre siguiente.',
      ],
    },
    {
      type: 'heading',
      level: 2,
      id: 'errores-frecuentes-al-estructurar',
      text: 'Errores frecuentes al estructurar un proyecto digital desde cero',
    },
    {
      type: 'paragraph',
      text: 'Incluso con un buen punto de partida, existen desvíos habituales que conviene vigilar durante el diseño inicial:',
    },
    {
      type: 'list',
      style: 'unordered',
      items: [
        'Copiar la arquitectura de una marca consolidada: un proyecto con años de archivo y equipo necesita secciones y taxonomías que solo estorban en una etapa temprana.',
        'Crear demasiadas categorías vacías: una estructura amplia sin contenido real fragmenta la atención y dificulta tanto la navegación del lector como el orden editorial.',
        'Elegir tecnología antes que estructura: la herramienta debe adaptarse al flujo de trabajo y a la arquitectura definida, no al revés.',
        'Separar el contenido de la sostenibilidad: producir piezas que atraen atención pero carecen de continuidad hacia el resto del proyecto termina generando esfuerzo sin retorno.',
        'No documentar las decisiones básicas: sin una breve referencia escrita sobre enfoque, público y límites del proyecto, es fácil aceptar ideas que desvían el rumbo cada semana.',
      ],
    },
    {
      type: 'heading',
      level: 2,
      id: 'preguntas-frecuentes',
      text: 'Preguntas frecuentes sobre cómo diseñar un proyecto digital desde cero',
    },
    {
      type: 'heading',
      level: 3,
      id: 'faq-dominio-antes-de-validar',
      text: '¿Necesito comprar el dominio y elegir herramientas antes de validar la idea?',
    },
    {
      type: 'paragraph',
      text: 'No. Comprar un dominio o contratar software de pago no valida si el problema importa al lector. Primero conviene redactar las cinco decisiones previas, probar la propuesta de valor con conversaciones reales y confirmar qué activo central necesitas. Solo entonces tiene sentido invertir en infraestructura técnica.',
    },
    {
      type: 'heading',
      level: 3,
      id: 'faq-prototipo-vs-mvp',
      text: '¿Cuál es la diferencia práctica entre un prototipo y un MVP?',
    },
    {
      type: 'paragraph',
      text: 'Un prototipo sirve para visualizar y probar la comprensión de una idea antes de construirla, sin que tenga que funcionar de forma definitiva. Un MVP sí es una versión real y usable que entregas a lectores o usuarios para obtener aprendizaje validado con el menor esfuerzo posible.',
    },
    {
      type: 'heading',
      level: 3,
      id: 'faq-tiempo-planificacion',
      text: '¿Cuánto tiempo conviene dedicar a la planificación previa antes de lanzar?',
    },
    {
      type: 'paragraph',
      text: 'Para un proyecto digital independiente, entre una y tres semanas enfocadas suelen bastar para definir el problema, la propuesta de valor, la taxonomía mínima y las primeras pruebas. Alargar esa fase durante meses sin contacto con lectores reales suele convertirse en sobrediseño.',
    },
    {
      type: 'heading',
      level: 3,
      id: 'faq-proyecto-en-marcha',
      text: '¿Qué hago si mi proyecto ya está publicado pero carece de estructura?',
    },
    {
      type: 'paragraph',
      text: 'No es necesario borrar todo y empezar de cero. Haz un inventario breve de lo publicado, agrupa los contenidos en pocas categorías claras y decide qué pieza actúa como núcleo. A partir de ahí, reorganiza enlaces internos y descarta o pospone los temas que no aporten a la propuesta principal.',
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
        'Fitzpatrick, Rob (2013). The Mom Test: How to Talk to Customers & Learn if Your Business Is a Good Idea When Everyone Is Lying to You. ISBN: 978-1-4921-8074-6.',
        'Nielsen Norman Group. Information Architecture: Study Guide. https://www.nngroup.com/articles/information-architecture-study-guide/',
        'Osterwalder, Alexander; Pigneur, Yves; Bernarda, Gregory; Smith, Alan (2014). Value Proposition Design: How to Create Products and Services Customers Want. John Wiley & Sons (ISBN: 978-1-118-96805-5).',
        'Ries, Eric (2011). The Lean Startup: How Today’s Entrepreneurs Use Continuous Innovation to Create Radically Successful Businesses. Crown Business (ISBN: 978-0-307-88789-4).',
        'Rosenfeld, Louis; Morville, Peter; Arango, Jorge (2015). Information Architecture: For the Web and Beyond (4.ª edición). O’Reilly Media (ISBN: 978-1-4919-1168-6).',
      ],
    },
    {
      type: 'heading',
      level: 2,
      id: 'conclusion-menos-piezas-mejor-conectadas',
      text: 'Diseñar menos piezas, mejor conectadas',
    },
    {
      type: 'paragraph',
      text: 'Diseñar un proyecto digital viable no requiere acertar con el plan perfecto el primer día. Requiere tomar unas pocas decisiones fundacionales con honestidad, validar antes de ampliar alcance y levantar una estructura sencilla donde cada contenido, recurso y canal cumpla una función clara.',
    },
    {
      type: 'paragraph',
      text: 'Cuando la estrategia precede a la herramienta y la estructura precede a la prisa, el avance deja de depender de impulsos aislados. Cada pieza nueva suma sobre la anterior, el proyecto gana coherencia frente al lector y el conocimiento inicial se transforma en activos digitales duraderos.',
    },
  ],
};

export default article;
