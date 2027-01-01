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
    'Guía operativa para diferenciar categorías, etiquetas y clústeres temáticos, evitar solapamientos y mantener un archivo editorial con criterios claros de actualización, fusión y revisión periódica.',
  author: {
    id: 'francisco-gonzalez',
    name: 'Francisco González',
    role: 'Editor y autor en FG Perspectiva',
    url: '/sobre-fg-perspectiva/',
  },
  status: 'published',
  createdAt: '2026-12-27T00:00:00Z',
  updatedAt: '2027-01-01T04:45:00Z',
  publishedAt: '2026-12-30T13:51:46Z',
  reviewedAt: '2026-12-30T13:49:14Z',
  reviewedBy: 'Editor FG Perspectiva',
  readingTimeMinutes: 12,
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
    alt: 'Fichero de nogal con fichas crema y separadores verdes y de latón sobre mesa de lino, junto a tres montones de notas.',
    width: 1376,
    height: 768,
    caption: 'Taxonomía, separadores y archivo ordenado: base operativa de un blog temático orientado a SEO.',
  },
  relatedArticleSlugs: ['estrategia-de-contenidos-para-un-blog-desde-cero'],
  aiAssisted: true,
  seo: {
    title: 'Organización editorial de un blog SEO | FG Perspectiva',
    description:
      'Guía práctica para organizar un blog temático SEO: clústeres, categorías frente a etiquetas, URLs limpias, enlazado interno y mantenimiento del archivo.',
    ogImage:
      'https://fgperspectiva.vercel.app/images/blog/piloto-organizacion-editorial-de-un-blog-tematico.jpg',
    ogImageAlt:
      'Fichero de nogal con fichas crema y separadores verdes y de latón sobre mesa de lino, junto a tres montones de notas.',
    twitterImage:
      'https://fgperspectiva.vercel.app/images/blog/piloto-organizacion-editorial-de-un-blog-tematico.jpg',
    twitterImageAlt:
      'Fichero de nogal con fichas crema y separadores verdes y de latón sobre mesa de lino, junto a tres montones de notas.',
  },
  content: [
    {
      type: 'paragraph',
      text: 'En los primeros meses de un blog casi todo el esfuerzo se concentra en publicar con regularidad. El desorden suele aparecer al superar la primera veintena de artículos: conviven textos parecidos que compiten entre sí, categorías demasiado amplias, etiquetas duplicadas y guías antiguas que dejan de enlazar a las piezas nuevas.',
    },
    {
      type: 'paragraph',
      text: 'La estrategia inicial define qué temas merece la pena cubrir y la arquitectura básica de un proyecto digital sostenible ordena las capas generales del sitio. La organización editorial se ocupa del blog como sistema vivo: cómo se clasifican las entradas, cómo se conectan mediante enlaces internos y qué reglas mantienen legible y útil el archivo para lectores y buscadores.',
      segments: [
        {
          type: 'text',
          text: 'La estrategia inicial define qué temas merece la pena cubrir y la ',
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
          text: ' ordena las capas generales del sitio. La organización editorial se ocupa del blog como sistema vivo: cómo se clasifican las entradas, cómo se conectan mediante enlaces internos y qué reglas mantienen legible y útil el archivo para lectores y buscadores.',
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
      text: 'Organizar un blog no consiste en acumular complementos técnicos ni en diseñar menús complejos. Consiste en aplicar cuatro preguntas claras cada vez que entra o se revisa un artículo: a qué bloque pertenece, qué intención resuelve sin duplicar otra entrada, desde qué páginas debe descubrirse y qué ocurre cuando su contenido envejece.',
    },
    {
      type: 'quote',
      text: 'La coherencia editorial nace de una estructura comprensible tanto para el lector como para los buscadores.',
      attribution: 'Criterio editorial de FG Perspectiva',
    },
    {
      type: 'paragraph',
      text: 'Un archivo ordenado reduce la fricción de lectura y evita responder dos veces a la misma consulta con distinto titular. Así el conocimiento acumulado pasa de ser un listado cronológico a convertirse en una biblioteca consultable. Cada URL representa entonces una intención clara y bien conectada dentro del conjunto.',
    },
    {
      type: 'heading',
      level: 2,
      id: 'jerarquia-clusteres-tematicos',
      text: 'Jerarquía por clústeres: piezas pilar, guías de desarrollo y apoyo',
    },
    {
      type: 'paragraph',
      text: 'Tratar todas las entradas con el mismo peso convierte el blog en un flujo cronológico donde lo más valioso se hunde al publicar novedades. El modelo de clústeres evita esa pérdida agrupando los contenidos alrededor de una pregunta central y varias preguntas específicas.',
    },
    {
      type: 'list',
      style: 'unordered',
      items: [
        'Artículos pilar: guías troncales que tratan un tema amplio con visión de conjunto y enlazan de forma ordenada hacia los desarrollos específicos.',
        'Guías de desarrollo: piezas complementarias que profundizan en una parte concreta del pilar —un proceso, una taxonomía o una práctica operativa— sin repetir su introducción ni competir por la misma intención.',
        'Piezas de apoyo: artículos acotados a dudas concretas, comparaciones razonadas o procedimientos breves que refuerzan el conjunto y devuelven contexto hacia su guía principal.',
      ],
    },
    {
      type: 'paragraph',
      text: 'Una regla útil para evitar jerarquías artificiales es no abrir un clúster nuevo sin capacidad real de sostenerlo con varias piezas distintas. Un tema tratado una sola vez encaja mejor dentro de una categoría existente como entrada puntual hasta confirmar si justifica más profundidad.',
    },
    {
      type: 'heading',
      level: 3,
      id: 'ejemplo-practico-cluster-editorial',
      text: 'Ejemplo práctico de clúster editorial',
    },
    {
      type: 'paragraph',
      text: 'A modo de ejemplo genérico —ajeno al catálogo real de FG Perspectiva—, imaginemos un blog dedicado a la gestión del conocimiento personal que quiere estructurar un clúster sobre toma de notas:',
    },
    {
      type: 'list',
      style: 'unordered',
      items: [
        'Contenido pilar: «Cómo organizar un sistema personal de notas digitales». Ofrece el mapa completo de captura, clasificación, consulta y revisión sin entrar en cada detalle técnico.',
        'Contenido complementario 1: «Carpetas o etiquetas en un archivo de notas: cómo elegir según tu uso». Profundiza únicamente en el criterio de clasificación.',
        'Contenido complementario 2: «Cómo realizar una revisión semanal de notas pendientes». Detalla un procedimiento práctico de limpieza y priorización.',
        'Contenido complementario 3: «Cómo archivar proyectos terminados sin perder referencias útiles». Resuelve qué conservar, cómo nombrarlo y cómo recuperarlo más adelante.',
      ],
    },
    {
      type: 'paragraph',
      text: 'La lógica de enlazado es sencilla y bidireccional: el pilar enlaza hacia cada pieza complementaria en el apartado donde resume esa tarea. A su vez, cada guía complementaria devuelve un enlace contextual hacia el pilar y, solo cuando ayuda a completar el recorrido del lector, conecta con una guía hermana.',
    },
    {
      type: 'heading',
      level: 2,
      id: 'categorias-etiquetas-y-urls',
      text: 'Categorías, etiquetas y claridad en URLs',
    },
    {
      type: 'paragraph',
      text: 'La taxonomía editorial suele deteriorarse por dos excesos opuestos: crear demasiadas categorías casi vacías o multiplicar etiquetas sin criterio hasta que cada entrada tiene una propia. Separar la función de cada elemento devuelve orden al sistema.',
    },
    {
      type: 'heading',
      level: 3,
      id: 'funcion-de-categorias',
      text: 'Categorías: la estructura principal del archivo',
    },
    {
      type: 'paragraph',
      text: 'Las categorías representan las grandes áreas estables del blog y actúan como índice principal de lectura. Conviene que sean pocas, mutuamente excluyentes y reconocibles por su nombre. En la práctica, asignar cada entrada a una única categoría principal evita diluir el árbol temático y repetir listados.',
    },
    {
      type: 'heading',
      level: 3,
      id: 'funcion-de-etiquetas',
      text: 'Etiquetas: precisión transversal y criterio de noindex',
    },
    {
      type: 'paragraph',
      text: 'Las etiquetas conectan conceptos transversales presentes en distintas categorías, como «taxonomía editorial» o «enlazado interno». No deben funcionar como sinónimos de la categoría ni crearse para un único artículo.',
    },
    {
      type: 'paragraph',
      text: 'Cuando un gestor de contenidos genera páginas públicas de archivo para cada etiqueta, es habitual que muchas queden con una sola entrada o con contenido casi idéntico a la categoría. En esos casos concretos puede tener sentido aplicar la directiva noindex a las páginas de archivo o etiquetas de escaso valor, o directamente no publicar URLs independientes para ellas. No se trata de ocultar contenido útil, sino de evitar que el buscador dedique atención a listados pobres que no responden a una búsqueda real.',
    },
    {
      type: 'heading',
      level: 3,
      id: 'diferencias-categorias-etiquetas-clusteres',
      text: 'Diferencias prácticas entre categorías, etiquetas y clústeres',
    },
    {
      type: 'paragraph',
      text: 'Aunque suelen confundirse, estos tres mecanismos cumplen papeles complementarios dentro de un blog temático:',
    },
    {
      type: 'list',
      style: 'unordered',
      items: [
        'Categorías — Función: dividir el blog en grandes temas estables y fáciles de navegar desde el menú o el índice principal. Relación: enmarcan a los artículos y suelen alojar uno o varios clústeres. Error a evitar: abrir una categoría nueva cada vez que aparece un subtema o asignar la misma entrada a varias categorías por costumbre.',
        'Etiquetas — Función: agrupar matices o conceptos transversales que cruzan varias categorías sin alterar la jerarquía principal. Relación: complementan el descubrimiento interno dentro de una biblioteca amplia. Error a evitar: duplicar nombres de categoría, crear variantes en singular y plural o indexar páginas de etiqueta vacías o con un solo artículo.',
        'Clústeres temáticos — Función: organizar contenidos alrededor de una intención de búsqueda principal (pilar) y sus subtemas relacionados mediante enlaces internos. Relación: pueden vivir dentro de una categoría o apoyarse en ella para dar profundidad temática real. Error a evitar: redactar varias piezas parecidas sin diferenciar su enfoque ni enlazarlas entre sí de forma coherente.',
      ],
    },
    {
      type: 'paragraph',
      text: 'En conjunto, la categoría responde a en qué área del blog está el lector; el clúster ordena qué recorrido de lectura necesita para comprender un tema; y la etiqueta señala atributos concretos compartidos entre piezas distintas.',
    },
    {
      type: 'heading',
      level: 3,
      id: 'claridad-y-consolidacion-de-urls',
      text: 'Claridad y consolidación de URLs canónicas',
    },
    {
      type: 'paragraph',
      text: 'Una URL editorial clara es breve, descriptiva y estable. Conviene usar minúsculas, guiones para separar palabras y evitar fechas innecesarias en temas atemporales.',
    },
    {
      type: 'paragraph',
      text: 'En su documentación sobre consolidación de URLs duplicadas, Google Search Central explica que la canonicalización señala qué versión debe considerarse principal. Para lograrlo se combinan etiquetas rel="canonical" (incluidas las autorreferenciales), redirecciones permanentes 301 cuando se retira o unifica una dirección, y un sitemap que liste solo URLs canónicas. La coherencia entre estas señales evita contradicciones al rastrear el sitio.',
    },
    {
      type: 'heading',
      level: 2,
      id: 'canibalizacion-y-enlazado-interno',
      text: 'Canibalización de contenidos y enlazado interno editorial',
    },
    {
      type: 'paragraph',
      text: 'La canibalización editorial aparece cuando dos o más entradas responden prácticamente a la misma intención con argumentos equivalentes. No exige texto copiado: bastan dos guías introductorias publicadas en fechas distintas con títulos parecidos. Antes de aprobar un tema nuevo, conviene contrastar su ángulo con el archivo existente para decidir si procede crear una pieza nueva, ampliar una publicada o dividir un tema demasiado amplio.',
    },
    {
      type: 'paragraph',
      text: 'Una vez definida la función de cada artículo, el enlazado interno une el archivo. La guía de Google Search Central sobre prácticas recomendadas de enlaces destaca tres principios básicos. Primero, emplear enlaces HTML estándar rastreables con atributo href. Segundo, redactar textos de anclaje concisos y descriptivos, evitando fórmulas genéricas como «haz clic aquí» o la repetición forzada de palabras clave. Tercero, conectar páginas relevantes de forma contextual para evitar contenidos huérfanos.',
    },
    {
      type: 'paragraph',
      text: 'Aplicar esos principios con sobriedad significa enlazar solo cuando el destino amplía de verdad la idea que se está leyendo. Por ejemplo, vincular la higiene editorial con un enfoque de marketing digital orientado a audiencias muestra por qué un blog organizado busca lectores recurrentes que encuentran el siguiente paso lógico, no visitas aisladas.',
      segments: [
        {
          type: 'text',
          text: 'Aplicar esos principios con sobriedad significa enlazar solo cuando el destino amplía de verdad la idea que se está leyendo. Por ejemplo, vincular la higiene editorial con un enfoque de ',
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
          text: ' muestra por qué un blog organizado busca lectores recurrentes que encuentran el siguiente paso lógico, no visitas aisladas.',
        },
      ],
    },
    {
      type: 'callout',
      title: 'Regla de disciplina en el enlazado',
      text: 'Es preferible incorporar entre dos y cuatro destinos editoriales bien justificados que saturar cada párrafo de enlaces repetidos. Evitar duplicar exactamente la misma URL entre el cuerpo del texto y el bloque de artículos relacionados mejora la claridad y aprovecha mejor cada recomendación.',
    },
    {
      type: 'heading',
      level: 2,
      id: 'gobierno-del-archivo-y-mantenimiento',
      text: 'Gobierno del archivo: estados, actualización y consolidación',
    },
    {
      type: 'paragraph',
      text: 'Un blog sostenible no se mide solo por cuántas piezas publica, sino por la calidad global que conserva con el tiempo. La documentación de Google Search Central sobre contenido útil y fiable insiste en priorizar el rigor editorial, la profundidad, la originalidad y la autoría transparente frente a la producción masiva pensada únicamente para captar clics.',
    },
    {
      type: 'paragraph',
      text: 'Para sostener ese estándar resulta útil gobernar cada entrada mediante cuatro estados claros:',
    },
    {
      type: 'list',
      style: 'ordered',
      items: [
        'Borrador (draft): pieza en investigación o redacción, estrictamente fuera del sitemap, de las categorías públicas y del enlazado interno.',
        'En revisión (in_review): texto, metadatos, enlaces e imagen preparados para control editorial y técnico antes de autorizar su publicación.',
        'Publicado (published): contenido aprobado con fecha ISO válida, autoría clara y URL canónica accesible en el índice del blog.',
        'Archivado (archived): pieza retirada o superada que ya no aporta valor independiente dentro del catálogo activo.',
      ],
    },
    {
      type: 'heading',
      level: 3,
      id: 'decidir-que-hacer-con-un-articulo-existente',
      text: 'Cómo decidir qué hacer con un artículo existente',
    },
    {
      type: 'paragraph',
      text: 'Al revisar entradas ya publicadas conviene evitar dos extremos: reescribir todo por inercia o borrar URLs sin análisis. Según el estado real del texto y la vigencia de su intención, la decisión suele encajar en una de estas cinco opciones:',
    },
    {
      type: 'list',
      style: 'unordered',
      items: [
        'Mantener: la intención sigue vigente, el enfoque es claro, los enlaces funcionan y la información no ha quedado obsoleta. No requiere cambios artificiales ni alterar su fecha de actualización.',
        'Actualizar: el tema y la estructura siguen siendo válidos, pero conviene corregir datos desfasados, referencias, capturas, ejemplos o criterios que hayan evolucionado.',
        'Ampliar: el artículo responde bien a una parte del problema, pero deja huecos evidentes frente a lo que el lector necesita para completar la tarea. Conviene sumar apartados prácticos sin añadir relleno.',
        'Fusionar: dos o más artículos resuelven la misma intención de búsqueda con argumentos equivalentes y se reparten relevancia o enlaces. Se consolida el contenido útil en la URL más sólida y clara.',
        'Retirar o redirigir: la pieza ha perdido vigencia o no tiene sentido editorial independiente. Si existe un reemplazo equivalente y útil para el lector, se evalúa una redirección 301 hacia esa página; si no lo hay, puede retirarse de forma limpia.',
      ],
    },
    {
      type: 'paragraph',
      text: 'Una redirección 301 es una decisión técnica que debe estar justificada por equivalencia real de contenido, revisión de enlaces internos y externos y análisis de tráfico o visibilidad previa. No debe aplicarse de forma automática solo porque dos artículos compartan palabras o tengan un parentesco temático superficial.',
    },
    {
      type: 'heading',
      level: 2,
      id: 'mantenimiento-periodico-checklist',
      text: 'Mantenimiento periódico: lista de comprobación del archivo',
    },
    {
      type: 'paragraph',
      text: 'Una revisión sistemática evita que los pequeños desajustes se acumulen con el paso de los meses. La siguiente lista de comprobación sirve como guía práctica para auditar un blog en marcha:',
    },
    {
      type: 'list',
      style: 'unordered',
      items: [
        'Coherencia de categorías: comprobar que cada entrada está en la categoría adecuada y que ninguna área queda vacía o excesivamente dispersa.',
        'Utilidad de las etiquetas: depurar duplicados, variantes innecesarias o etiquetas creadas para un solo artículo que no facilitan la navegación.',
        'Solapamientos temáticos: revisar títulos y enfoques recientes para detectar posibles canibalizaciones o duplicidad de intención.',
        'Enlaces internos: confirmar que las piezas importantes reciben enlaces contextuales pertinentes y no quedan aisladas en el archivo.',
        'Enlaces rotos: detectar y corregir referencias internas o externas que devuelvan error o apunten a rutas obsoletas.',
        'Actualización de contenidos: identificar guías cuyos ejemplos, referencias o recomendaciones hayan quedado desfasados y registrar cambios de fecha solo cuando la revisión sea sustancial.',
        'Consistencia de URLs: verificar que no existen variantes inesperadas (barra final, mayúsculas o redirecciones en cadena) ni discrepancias con la etiqueta canonical.',
        'Estado de indexabilidad de las páginas existentes: comprobar qué URLs públicas reales deben indexarse y cuáles, como listados finos, paginaciones o archivos de etiquetas de escaso valor cuando la plataforma los cree, conviene mantener en noindex.',
      ],
    },
    {
      type: 'paragraph',
      text: 'Al revisar la accesibilidad del archivo suele utilizarse la profundidad de clics como referencia práctica: procurar que las guías principales queden razonablemente cerca de la portada o de su categoría mejora la navegación humana y el descubrimiento interno. Conviene tener claro, sin embargo, que el número de clics es un criterio de arquitectura y usabilidad, no una regla oficial de Google ni una garantía de indexación.',
    },
    {
      type: 'heading',
      level: 2,
      id: 'ejemplo-ilustrativo-reordenacion',
      text: 'Ejemplo ilustrativo: ordenación de un archivo temático acumulado',
    },
    {
      type: 'paragraph',
      text: 'Imaginemos un escenario puramente ilustrativo —no correspondiente a un caso real medido—: un blog independiente de productividad que ha publicado treinta y seis artículos durante un año sin mapa editorial previo.',
    },
    {
      type: 'list',
      style: 'unordered',
      items: [
        'Situación inicial: diez categorías creadas sobre la marcha (algunas con solo dos entradas), cuarenta etiquetas casi sin reutilizar, tres artículos introductorios distintos sobre gestión del tiempo y varias guías sin enlaces entrantes desde el resto del sitio.',
        'Acciones de reordenación: se agrupan las diez categorías en cuatro bloques estables y se depuran las etiquetas sin recorrido real. Después se fusionan los tres textos equivalentes en una única guía pilar, manteniendo la URL más clara y aplicando redirecciones 301 justificadas desde las dos retiradas. Por último, se añaden enlaces contextuales donde existía una relación natural para eliminar páginas huérfanas.',
        'Resultado editorial: sin publicar una sola entrada nueva, el archivo resulta más fácil de recorrer, mantener y ampliar con criterio.',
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
      text: 'Sí, en la mayoría de los blogs temáticos resulta preferible. Asignar una única categoría principal obliga a definir con precisión el enfoque de cada entrada y evita índices repetidos. Si un artículo toca un tema secundario, las etiquetas controladas o los enlaces internos resuelven mejor esa conexión transversal.',
    },
    {
      type: 'heading',
      level: 3,
      id: 'faq-cuando-fusionar-dos-articulos',
      text: '¿Cuándo conviene fusionar dos artículos antiguos en lugar de mantener ambos?',
    },
    {
      type: 'paragraph',
      text: 'Conviene fusionarlos cuando responden a la misma intención de búsqueda, comparten la mayoría de sus apartados y ninguno aporta un enfoque distinto. Si uno resuelve un nivel introductorio y otro desarrolla una fase operativa diferente, es mejor diferenciarlos con claridad y conectarlos entre sí.',
    },
    {
      type: 'heading',
      level: 3,
      id: 'faq-frecuencia-revision-archivo',
      text: '¿Con qué frecuencia conviene revisar la organización del archivo?',
    },
    {
      type: 'paragraph',
      text: 'En un blog independiente que publica entre dos y cuatro artículos al mes, una revisión trimestral suele bastar para comprobar enlaces, detectar solapamientos recientes y priorizar actualizaciones. Con mayor volumen editorial, conviene integrar ese control antes de publicar cada nueva entrada.',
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
      text: 'La ventaja real de un blog temático bien organizado no se percibe en el primer artículo, sino al llegar al vigésimo o al quincuagésimo. Cuando las categorías están acotadas, las etiquetas cumplen un papel claro, las URLs se mantienen estables y los enlaces responden a relaciones genuinas, cada publicación suma claridad en lugar de ruido.',
    },
    {
      type: 'paragraph',
      text: 'Cuidar el orden editorial y el mantenimiento del archivo no es una tarea secundaria. Es la condición que transforma un conjunto de entradas sueltas en un activo de conocimiento útil, duradero y fácil de recorrer.',
    },
  ],
};

export default article;
