import type { BlogArticle } from '../../types.ts';

const article: BlogArticle = {
  id: 'pilot-contenidos-001',
  slug: 'piloto-organizacion-editorial-de-un-blog-tematico',
  path: '/blog/articulo/piloto-organizacion-editorial-de-un-blog-tematico/',
  categoryId: 'cat-contenidos-blogging-seo',
  categorySlug: 'contenidos-blogging-y-seo',
  title:
    'Organización editorial de un blog temático orientado a SEO: taxonomías, clústeres y mantenimiento del archivo',
  subtitle:
    'Cómo ordenar jerarquías, categorías, etiquetas, URLs, enlazado interno y actualizaciones para que un blog en marcha crezca con coherencia y sin canibalización.',
  excerpt:
    'Una guía operativa de blogging y SEO editorial para estructurar clústeres temáticos, separar categorías y etiquetas, evitar solapamientos y gobernar el mantenimiento de un archivo en crecimiento.',
  author: {
    id: 'francisco-gonzalez',
    name: 'Francisco González',
    role: 'Editor y autor en FG Perspectiva',
    url: '/sobre-fg-perspectiva/',
  },
  status: 'published',
  createdAt: '2026-12-27T00:00:00Z',
  updatedAt: '2026-12-30T13:51:46Z',
  publishedAt: '2026-12-30T13:51:46Z',
  reviewedAt: '2026-12-30T13:49:14Z',
  reviewedBy: 'fjgjavier@gmail.com',
  readingTimeMinutes: 9,
  tags: [
    'organización editorial',
    'blogging',
    'seo',
    'taxonomía editorial',
    'clústeres temáticos',
  ],
  featured: false,
  coverImage: {
    url: '/images/blog/piloto-organizacion-editorial-de-un-blog-tematico.jpg',
    alt: 'Fichero editorial artesanal de madera de nogal con fichas crema y separadores en verde bosque, salvia y latón junto a pequeños bloques ordenados sobre mesa de lino, representando la organización editorial de un blog temático',
    width: 1376,
    height: 768,
    caption: 'Taxonomía, separadores y archivo ordenado: base operativa de un blog temático orientado a SEO.',
  },
  relatedArticleSlugs: ['estrategia-de-contenidos-para-un-blog-desde-cero'],
  aiAssisted: true,
  seo: {
    title: 'Organización editorial de un blog temático | FG Perspectiva',
    description:
      'Aprende a organizar un blog temático orientado a SEO: clústeres, categorías y etiquetas, URLs limpias, enlazado interno y actualización del archivo.',
    ogImage:
      'https://fgperspectiva.vercel.app/images/blog/piloto-organizacion-editorial-de-un-blog-tematico.jpg',
    ogImageAlt:
      'Fichero editorial de nogal con fichas crema y separadores en verde bosque, salvia y latón representando la organización de un blog temático',
    twitterImage:
      'https://fgperspectiva.vercel.app/images/blog/piloto-organizacion-editorial-de-un-blog-tematico.jpg',
    twitterImageAlt:
      'Fichero editorial de nogal con fichas crema y separadores en verde bosque, salvia y latón representando la organización de un blog temático',
  },
  content: [
    {
      type: 'paragraph',
      text: 'En los primeros meses de un blog casi todo el esfuerzo se concentra en publicar con regularidad. El problema aparece cuando el archivo cruza la barrera de la primera veintena de artículos: empiezan a convivir textos parecidos que compiten entre sí, categorías demasiado amplias, etiquetas duplicadas en singular y plural, y guías antiguas que dejan de enlazar a las piezas nuevas.',
    },
    {
      type: 'paragraph',
      text: 'Mientras la estrategia inicial define qué temas merece la pena cubrir y la arquitectura básica de un proyecto digital sostenible ordena las capas generales del sitio, la organización editorial se ocupa específicamente del blog como sistema vivo: cómo se clasifican las entradas, cómo se relacionan mediante enlaces internos y qué criterios mantienen legible y útil el archivo tanto para el lector como para los buscadores.',
      segments: [
        {
          type: 'text',
          text: 'Mientras la estrategia inicial define qué temas merece la pena cubrir y la ',
        },
        {
          type: 'link',
          id: 'lnk-pilot-contenidos-01',
          anchorText: 'arquitectura básica de un proyecto digital sostenible',
          targetPath: '/blog/articulo/piloto-arquitectura-de-un-proyecto-digital/',
          relationType: 'editorial_contextual',
        },
        {
          type: 'text',
          text: ' ordena las capas generales del sitio, la organización editorial se ocupa específicamente del blog como sistema vivo: cómo se clasifican las entradas, cómo se relacionan mediante enlaces internos y qué criterios mantienen legible y útil el archivo tanto para el lector como para los buscadores.',
        },
      ],
    },
    {
      type: 'heading',
      level: 2,
      id: 'que-significa-organizar-un-blog-tematico',
      text: 'Qué significa organizar editorialmente un blog temático',
    },
    {
      type: 'paragraph',
      text: 'Organizar un blog no consiste en acumular plugins de SEO ni en diseñar menús complicados. Consiste en establecer reglas claras para responder cuatro preguntas cada vez que entra o se revisa un artículo: a qué bloque temático pertenece, qué intención concreta resuelve sin duplicar otra entrada, desde qué páginas debe descubrirse y qué ocurre con él cuando su contenido envejece.',
    },
    {
      type: 'quote',
      text: 'La coherencia editorial nace de una estructura comprensible tanto para el lector como para los buscadores.',
      attribution: 'Criterio editorial de FG Perspectiva',
    },
    {
      type: 'paragraph',
      text: 'Un archivo ordenado reduce la fricción de lectura, evita publicar dos veces la misma respuesta con distinto titular y facilita que el conocimiento acumulado se convierta en una biblioteca consultable. Desde la perspectiva de posicionamiento, esa claridad también ayuda a que cada URL represente una intención reconocible y bien enlazada dentro del conjunto.',
    },
    {
      type: 'heading',
      level: 2,
      id: 'jerarquia-clusteres-tematicos',
      text: 'Jerarquía por clústeres: piezas pilar, guías de desarrollo y apoyo',
    },
    {
      type: 'paragraph',
      text: 'Tratar todas las entradas con el mismo peso convierte el blog en una sucesión cronológica donde lo más valioso se hunde en cuanto se publican artículos nuevos. El modelo de clústeres temáticos resuelve esa pérdida de visibilidad agrupando los contenidos alrededor de una pregunta central y varias preguntas específicas.',
    },
    {
      type: 'list',
      style: 'unordered',
      items: [
        'Artículos pilar: guías troncales que abordan un tema amplio con visión de conjunto y enlazan de forma ordenada hacia los desarrollos específicos.',
        'Guías de desarrollo: piezas complementarias que profundizan en una parte concreta del pilar —un proceso, una taxonomía, un criterio técnico o una práctica operativa— sin repetir su introducción ni competir por la misma intención.',
        'Piezas de apoyo o respuesta puntual: artículos acotados a dudas concretas, comparaciones razonadas o procedimientos específicos que refuerzan el conjunto y devuelven contexto hacia su guía principal.',
      ],
    },
    {
      type: 'paragraph',
      text: 'La regla práctica para evitar exceso de niveles es sencilla: no abras un clúster nuevo mientras no tengas capacidad real de respaldarlo con varias piezas distintas y complementarias. Un tema tratado una sola vez encaja mejor dentro de una categoría existente como artículo puntual hasta comprobar si justifica más profundidad.',
    },
    {
      type: 'heading',
      level: 2,
      id: 'categorias-etiquetas-y-urls',
      text: 'Categorías, etiquetas y claridad en URLs',
    },
    {
      type: 'paragraph',
      text: 'La taxonomía editorial suele deteriorarse por dos excesos opuestos: crear demasiadas categorías casi vacías o multiplicar etiquetas sin criterio hasta que cada entrada tiene su propia etiqueta irrepetible. Separar la función de cada elemento devuelve orden al sistema.',
    },
    {
      type: 'heading',
      level: 3,
      id: 'funcion-de-categorias',
      text: 'Categorías: la estructura principal del archivo',
    },
    {
      type: 'paragraph',
      text: 'Las categorías representan las grandes áreas estables del blog y actúan como índice principal de lectura. Conviene que sean pocas, mutuamente excluyentes y reconocibles por su nombre sin necesidad de explicaciones adicionales. En la práctica, cada artículo debería pertenecer a una única categoría principal para no diluir el árbol temático ni generar listados repetidos.',
    },
    {
      type: 'heading',
      level: 3,
      id: 'funcion-de-etiquetas',
      text: 'Etiquetas: precisión transversal con límite estricto',
    },
    {
      type: 'paragraph',
      text: 'Las etiquetas sirven para conectar transversalmente conceptos que aparecen en distintas categorías —por ejemplo, «taxonomía editorial» o «enlazado interno»—. No deberían usarse como sinónimos de la categoría ni inventarse para un solo artículo. Si una plataforma genera páginas de archivo indexables por cada etiqueta, conviene revisar cuáles aportan navegación real y cuáles solo crean listados delgados o casi vacíos.',
    },
    {
      type: 'heading',
      level: 3,
      id: 'claridad-y-consolidacion-de-urls',
      text: 'Claridad y consolidación de URLs canónicas',
    },
    {
      type: 'paragraph',
      text: 'Una URL editorial clara es breve, descriptiva, estable y consistente en su formato: minúsculas, guiones para separar palabras y ausencia de fechas innecesarias cuando el tema es atemporal. Además, conviene cuidar las señales técnicas cuando existen rutas parecidas o duplicadas.',
    },
    {
      type: 'paragraph',
      text: 'En su documentación sobre consolidación de URLs duplicadas, Google Search Central explica que la canonicalización permite indicar qué versión debe considerarse principal mediante etiquetas rel="canonical" (incluidas las autorreferenciales), redirecciones permanentes 301 cuando se retira o unifica una dirección, y un sitemap que liste únicamente URLs canónicas. Mantener coherencia entre estas señales evita contradicciones que fragmenten la lectura del sitio.',
    },
    {
      type: 'heading',
      level: 2,
      id: 'canibalizacion-y-enlazado-interno',
      text: 'Canibalización de contenidos y enlazado interno editorial',
    },
    {
      type: 'paragraph',
      text: 'La canibalización editorial ocurre cuando dos o más entradas del mismo blog responden prácticamente a la misma intención de búsqueda con argumentos equivalentes. No siempre implica un texto copiado: basta con dos guías introductorias redactadas en momentos distintos con títulos parecidos. Antes de aprobar un tema nuevo, conviene contrastar su ángulo con el catálogo publicado para decidir si procede crear una pieza independiente, ampliar una existente o dividir un tema demasiado amplio.',
    },
    {
      type: 'paragraph',
      text: 'Una vez diferenciada la función de cada artículo, el enlazado interno actúa como el tejido que une el archivo. La guía oficial de Google Search Central sobre prácticas recomendadas de enlaces subraya tres principios esenciales: utilizar enlaces HTML estándar rastreables con atributo href, redactar textos de anclaje concisos y descriptivos (evitando fórmulas genéricas como «haz clic aquí» o «leer más» y evitando la sobreoptimización de palabras clave), y conectar las páginas relevantes de manera contextual para no dejar contenidos huérfanos.',
    },
    {
      type: 'paragraph',
      text: 'En un blog temático, aplicar esos principios con sobriedad significa enlazar solo cuando el destino amplía o contextualiza de verdad la frase que está leyendo la persona. Por ejemplo, vincular la higiene editorial con un enfoque de marketing digital orientado a audiencias ayuda a entender por qué un blog organizado no persigue visitas aisladas, sino lectores recurrentes que encuentran fácilmente el siguiente paso lógico.',
      segments: [
        {
          type: 'text',
          text: 'En un blog temático, aplicar esos principios con sobriedad significa enlazar solo cuando el destino amplía o contextualiza de verdad la frase que está leyendo la persona. Por ejemplo, vincular la higiene editorial con un enfoque de ',
        },
        {
          type: 'link',
          id: 'lnk-pilot-contenidos-02',
          anchorText: 'marketing digital orientado a audiencias',
          targetPath: '/blog/articulo/que-es-el-marketing-digital/',
          relationType: 'editorial_contextual',
        },
        {
          type: 'text',
          text: ' ayuda a entender por qué un blog organizado no persigue visitas aisladas, sino lectores recurrentes que encuentran fácilmente el siguiente paso lógico.',
        },
      ],
    },
    {
      type: 'callout',
      title: 'Regla de disciplina en el enlazado',
      text: 'Es preferible incorporar entre dos y cuatro destinos editoriales bien justificados que saturar cada párrafo de enlaces repetidos. Además, evitar duplicar exactamente la misma URL entre el cuerpo del texto y el bloque de artículos relacionados mejora la claridad y aprovecha mejor cada espacio de recomendación.',
    },
    {
      type: 'heading',
      level: 2,
      id: 'gobierno-del-archivo-y-mantenimiento',
      text: 'Gobierno del archivo: estados, actualización y consolidación',
    },
    {
      type: 'paragraph',
      text: 'Un blog sostenible no se mide únicamente por cuántas piezas publica, sino por la calidad global que mantiene con el paso del tiempo. La documentación de Google Search Central sobre creación de contenido útil, fiable y pensado para las personas insiste en priorizar el esfuerzo editorial genuino, la profundidad, la originalidad y la transparencia de autoría frente a la producción masiva pensada solo para captar clics.',
    },
    {
      type: 'paragraph',
      text: 'Para sostener ese estándar en la práctica, resulta útil gobernar cada entrada mediante cuatro estados claros y una decisión periódica de mantenimiento:',
    },
    {
      type: 'list',
      style: 'ordered',
      items: [
        'Borrador (draft): pieza en investigación o redacción, estrictamente fuera del sitemap, de las categorías públicas y del enlazado interno.',
        'En revisión (in_review): texto, metadatos, enlaces e imagen preparados para control editorial y técnico antes de autorizar su salida.',
        'Publicado (published): contenido aprobado con fecha ISO válida, autoría clara y URL canónica accesible en el índice del blog.',
        'Archivado (archived): pieza retirada o superada cuyo contenido ya no aporta valor independiente; si existe un reemplazo equivalente, se consolida mediante redirección 301 en lugar de dejarla abandonada.',
      ],
    },
    {
      type: 'paragraph',
      text: 'Cuando un artículo publicado empieza a quedar desfasado, no hace falta reescribirlo por rutina ni borrarlo a la ligera. Conviene elegir entre tres acciones: actualizarlo si la intención sigue vigente pero han cambiado datos o prácticas; fusionarlo con una pieza más completa si duplica otra intención; o mantenerlo intacto si sigue respondiendo con rigor a una pregunta estable.',
    },
    {
      type: 'heading',
      level: 2,
      id: 'ejemplo-ilustrativo-reordenacion',
      text: 'Ejemplo ilustrativo: ordenación de un archivo temático acumulado',
    },
    {
      type: 'paragraph',
      text: 'Imaginemos un escenario puramente ilustrativo —no correspondiente a un caso real medido—: un blog de productividad independiente que ha publicado treinta y seis artículos durante un año sin mapa editorial previo.',
    },
    {
      type: 'list',
      style: 'unordered',
      items: [
        'Situación inicial: diez categorías creadas sobre la marcha (algunas con solo dos entradas), cuarenta etiquetas casi sin reutilizar, tres artículos introductorios distintos sobre gestión del tiempo y varias guías sin ningún enlace entrante desde el resto del sitio.',
        'Reordenación gradual: se agrupan las diez categorías en cuatro bloques temáticos estables, se depuran las etiquetas que no conectan al menos varias piezas, se fusionan los tres textos solapados en una única guía pilar conservando su URL más clara con redirecciones 301 desde las otras dos, y se añaden enlaces contextuales puntuales para eliminar páginas huérfanas. Sin publicar ni una sola entrada adicional, el archivo se vuelve más fácil de recorrer, mantener y ampliar.',
      ],
    },
    {
      type: 'heading',
      level: 2,
      id: 'preguntas-frecuentes-organizacion-blog',
      text: 'Preguntas frecuentes sobre la organización de un blog SEO',
    },
    {
      type: 'heading',
      level: 3,
      id: 'faq-publicar-en-una-sola-categoria',
      text: '¿Es mejor asignar cada artículo a una sola categoría?',
    },
    {
      type: 'paragraph',
      text: 'En la mayoría de los blogs temáticos sí. Asignar una única categoría principal obliga a definir con precisión el enfoque de cada entrada y evita que varios índices muestren exactamente las mismas combinaciones de artículos. Cuando un contenido toca un concepto secundario, las etiquetas controladas o los enlaces internos resuelven mejor esa relación transversal.',
    },
    {
      type: 'heading',
      level: 3,
      id: 'faq-cuando-fusionar-dos-articulos',
      text: '¿Cuándo conviene fusionar dos artículos antiguos en lugar de mantener ambos?',
    },
    {
      type: 'paragraph',
      text: 'Conviene fusionarlos cuando ambos responden a la misma intención de búsqueda, comparten la mayor parte de sus apartados y ninguno aporta un enfoque claramente distinto. Si uno resuelve un nivel introductorio y otro desarrolla una fase operativa diferente, es preferible diferenciarlos con claridad y conectarlos entre sí.',
    },
    {
      type: 'heading',
      level: 3,
      id: 'faq-frecuencia-revision-archivo',
      text: '¿Con qué frecuencia conviene revisar la organización del archivo?',
    },
    {
      type: 'paragraph',
      text: 'Para un blog independiente que publica entre dos y cuatro artículos al mes, una revisión trimestral suele bastar para comprobar enlaces internos, detectar solapamientos recientes y priorizar qué guías requieren actualización. En proyectos con mayor volumen editorial, ese control conviene integrarlo en el propio flujo previo a cada nueva publicación.',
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
        'Google Search Central. Prácticas recomendadas de enlaces para Google. https://developers.google.com/search/docs/crawling-indexing/links-crawlable',
        'Google Search Central. Creación de contenido útil, fiable y pensado para las personas. https://developers.google.com/search/docs/fundamentals/creating-helpful-content',
        'Google Search Central. Cómo consolidar URLs duplicadas (canonicalización). https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls',
      ],
    },
    {
      type: 'heading',
      level: 2,
      id: 'conclusion-archivo-ordenado',
      text: 'Un archivo ordenado trabaja a favor del lector',
    },
    {
      type: 'paragraph',
      text: 'La ventaja real de un blog temático bien organizado no se aprecia en el primer artículo, sino en el vigésimo o el quincuagésimo. Cuando las categorías están acotadas, las etiquetas cumplen un papel preciso, las URLs permanecen limpias y los enlaces responden a relaciones auténticas, cada nueva publicación suma claridad en lugar de ruido.',
    },
    {
      type: 'paragraph',
      text: 'Cuidar el orden editorial y el mantenimiento del archivo no es trabajo administrativo secundario: es la condición que transforma un conjunto de entradas sueltas en un activo de conocimiento útil, duradero y fácil de recorrer.',
    },
  ],
};

export default article;
