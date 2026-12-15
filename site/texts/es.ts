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
  missing: { heading: 'Esta página no existe', back: 'Vuelve a la página principal' },
  credits: {
    title: 'Autores de los modelos 3D',
    about:
      'Las siluetas de este sitio se hicieron a partir de modelos 3D que sus autores compartieron. Cambiamos su escala y su postura. Los mismos modelos aparecen en la imagen de la aplicación.',
    by: 'de',
  },
};
