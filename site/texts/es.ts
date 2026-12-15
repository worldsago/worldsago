import type { SiteTexts } from './pl';

export const texts: SiteTexts = {
  title: 'Worlds Ago: un viaje en el tiempo',
  description:
    'Cuándo vivieron los dinosaurios, qué tamaño tenían y qué historias sobre ellos son mitos. En la aplicación los verás en 3D.',
  nav: {
    label: 'Principal',
    home: 'Viaje en el tiempo',
    animals: 'Animales',
    myths: 'Mitos y cuestionario',
    guide: 'Instrucciones',
  },
  open: 'Abrir la aplicación',
  language: 'Idioma',
  skip: 'Ir al contenido',
  home: {
    heading: 'No todos los dinosaurios vivieron a la vez',
    lead: 'Visita dos lugares de hace millones de años y conoce a los animales que de verdad convivieron allí. En la aplicación los verás en 3D.',
    enter: (place) => `Ver ${place} en 3D`,
    years: (time) => `Hace ${time} millones de años`,
    hellCreek: {
      era: 'Cretácico tardío · Hell Creek, en la actual Montana',
      about:
        'Una llanura llena de ríos, árboles y plantas con flores, pero sin praderas, porque todavía no existían. Poco después, un asteroide chocó contra la Tierra.',
    },
    morrison: {
      era: 'Jurásico tardío · Morrison, en los actuales Wyoming y Colorado',
      about:
        'Una llanura bastante seca. Los árboles crecían sobre todo junto a los ríos, rodeados de helechos. En estas rocas no se han encontrado flores, pero sí muchísimos huesos de saurópodos gigantes.',
    },
    between:
      'El estegosaurio y el tiranosaurio nunca se encontraron: los separan 86 millones de años. Al tiranosaurio y a nosotros, solo 66 millones.',
    gap: (time: number) => `${time} millones de años`,
    today: 'Hoy',
    animals: 'Compara su tamaño y la época en que vivieron.',
    myths: 'Descubre qué historias populares no son ciertas.',
    evidence: '¿Cómo lo sabemos?',
    sure: {
      ok: 'Se ve en los fósiles.',
      mid: 'Lo indican los estudios y la comparación con otros animales.',
      hyp: 'Es lo que suponen los científicos, pero aún faltan pruebas.',
    },
    picture:
      'La aplicación Worlds Ago: brontosaurios y camptosaurios junto a un río, hace 152 millones de años',
    closing:
      'En la aplicación, cada dato indica hasta qué punto es seguro. Funciona en el navegador, sin instalar nada.',
  },
  kinds: {
    meat: 'carnívoro',
    plants: 'herbívoro',
    pterosaur: 'un pterosaurio, no un dinosaurio',
  },
  animals: {
    title: 'Qué tamaño tenían los dinosaurios',
    heading: '¿Qué tamaño tenían los dinosaurios?',
    lead: 'Todas las siluetas están dibujadas a la misma escala, así que se ve enseguida cuál era más grande. Al lado hay una persona para comparar.',
    ruler: (names) => `${names} a una misma escala, con marcas en metros`,
    human: 'Humano',
    atlas: 'Conócelos mejor',
    show: 'Mostrar',
    all: 'Todos',
    hellCreek: 'Cretácico, hace 66 millones de años',
    morrison: 'Jurásico, hace 152 millones de años',
    meat: 'Carnívoros',
    plants: 'Herbívoros',
    lived: 'Cuándo',
    length: 'Longitud',
    mass: 'Masa',
    meet: (name) => `${name} en 3D`,
    closing:
      'En la aplicación caminan, comen y beben. Haz clic en un animal para saber más sobre él.',
  },
  myths: {
    title: 'Mitos y cuestionario',
    heading: 'Mitos populares sobre los dinosaurios',
    of: (name, number, all) => `${name} · mito ${number} de ${all}`,
    said: (myth) => `«${myth}»`,
    science: '¿Qué dice la ciencia?',
    next: 'Siguiente mito',
    question: (number, all) => `Cuestionario · pregunta ${number} de ${all}`,
    right: '¡Muy bien!',
    wrong: 'No es correcto.',
    nextQuestion: 'Siguiente pregunta',
    closing: 'Ahora míralos en movimiento. En la aplicación puedes decirles qué hacer.',
  },
  guide: {
    title: 'Cómo usar la aplicación',
    heading: 'Cómo usar la aplicación',
    lead: 'La aplicación funciona en el navegador, en el ordenador y en el teléfono. No hay que instalar nada ni crear una cuenta. La primera carga puede tardar un momento, porque el navegador descarga los modelos de los animales.',
    camera: {
      title: 'Mira a tu alrededor',
      text: 'Puedes girar, acercar y mover la vista.',
      does: 'Qué quieres hacer',
      mouse: 'Ratón',
      touch: 'Dedos',
      keys: 'Teclado',
      moves: [
        ['Girar la vista', 'arrastra con el botón izquierdo', 'arrastra con un dedo', 'flechas'],
        ['Acercar o alejar', 'gira la rueda', 'separa o junta dos dedos', 'más y menos'],
        ['Mover la vista', 'arrastra con el botón derecho', 'arrastra con dos dedos', '–'],
      ],
    },
    steps: (app) => [
      {
        title: 'Elige un animal',
        text: [
          `Haz clic en un animal y aparecerán botones a su alrededor. Con «${app.ring.observe}», la cámara lo sigue. Los botones verdes le dicen qué hacer, por ejemplo «${app.behaviour.command.drink}» o «${app.behaviour.command.rest}».`,
          `¿No ves el animal que buscas? Abre la pestaña «${app.animals.title}» en el borde izquierdo y elígelo de la lista. La cámara lo encontrará.`,
        ],
        picture: 'animal',
        alt: 'Un triceratops con los botones de acciones a su alrededor',
      },
      {
        title: 'Descubre más sobre él',
        text: [
          `El botón «${app.ring.details}» abre un panel con el animal de cerca. Puedes girarlo y hacer clic en las partes de su cuerpo: la cabeza, las patas, la cola. Más abajo están su tamaño, su masa, su dieta y un mito con lo que dice la ciencia.`,
          `Los datos indican hasta qué punto son seguros: «${app.confidence.ok.short}», «${app.confidence.mid.short}» o «${app.confidence.hyp.short}».`,
        ],
        picture: 'panel',
        alt: 'El panel con el modelo del triceratops y la lista de partes del cuerpo',
      },
      {
        title: 'Viaja a otra época',
        text: [
          `Haz clic en el logo, en la esquina superior izquierda. Elige un lugar o ajusta el tiempo en el eje y pulsa «${app.time.go}». Debajo de la fecha se ve qué animales vivían entonces.`,
          `En el mismo menú están «${app.learn.guide}», que habla del lugar en el que estás, y «${app.learn.quiz}».`,
        ],
        picture: 'menu',
        alt: 'El menú bajo el logo: el eje del tiempo, la guía y el cuestionario',
      },
      {
        title: 'Cambia la hora y el tiempo',
        text: [
          `Haz clic en la hora, en la esquina superior derecha. Puedes hacer que sea de noche o provocar una tormenta o niebla. Si activas «${app.sky.flows}», las horas pasan solas.`,
        ],
        picture: 'sky',
        alt: 'El control de la hora del día y los botones del tiempo',
      },
      {
        title: 'Ajusta la aplicación',
        text: [
          `Los ajustes están en la esquina inferior izquierda. «${app.settings.human}» pone a una persona junto al animal elegido, para ver lo grande que era. «${app.settings.labels}» muestra u oculta los nombres sobre los animales. Aquí también se cambia el idioma.`,
          `Al principio la escena está en silencio. Activa «${app.settings.soundOn}» y ajusta el volumen con el control deslizante.`,
          `El navegador recuerda el idioma, la calidad de imagen, las etiquetas y el sonido para la próxima vez.`,
        ],
        picture: 'settings',
        alt: 'Los ajustes: vista, sonido, calidad de imagen e idioma',
      },
      {
        title: 'Si algo no funciona',
        text: [
          `¿La imagen va a tirones? Elige en los ajustes una calidad de imagen más baja: «${app.quality.medium}» o «${app.quality.low}».`,
          `¿La escena no se carga? Comprueba la conexión a internet y actualiza el navegador. Tiene que ser compatible con WebGL, es decir, con gráficos 3D.`,
        ],
      },
    ],
    closing: 'Eso es todo lo que necesitas. El resto lo descubrirás haciendo clic.',
  },
  missing: { heading: 'Esta página no existe', back: 'Vuelve a la página principal' },
  privacy: {
    title: 'Privacidad',
    about: [
      'No usamos cookies ni herramientas de seguimiento ajenas. Solo contamos cuántas veces alguien abrió una página, leyó un mito, terminó el cuestionario o pasó a un animal en la aplicación.',
      'Nuestro servidor anota la hora, el país, el tipo de navegador y la página de la que viene cada visita. No anota la dirección IP, así que no sabemos quién nos visita. Borramos estos registros a los 400 días.',
      'En tu navegador solo se guarda el idioma que elegiste.',
    ],
  },
  credits: {
    title: 'Autores de los modelos 3D',
    about:
      'Las siluetas de este sitio se hicieron a partir de modelos 3D que sus autores compartieron. Cambiamos su escala y su postura. Los mismos modelos aparecen en las imágenes de la aplicación.',
    by: 'de',
  },
};
