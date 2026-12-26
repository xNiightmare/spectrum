'use strict';
/** @typedef {{name:string, href:string, image:string, alt:string, description:string, category:string}} Solution */
/** @type {Solution[]} */
const services = [
 {name:'Laboratorio de ensayo',href:'laboratorio.html',image:'images/gallery/NOM81-01.jpg',alt:'Sonómetro durante una medición de ruido en exteriores',description:'Medición y evaluación de ruido y vibraciones en fuentes fijas, ambiente laboral y otras aplicaciones.',category:'Medición'},
 {name:'Control de ruido',href:'control.html',image:'images/gallery/CR9.jpg',alt:'Barrera acústica instalada en un entorno industrial',description:'Diagnóstico, análisis y diseño de soluciones para controlar el ruido y las vibraciones.',category:'Ingeniería'},
 {name:'Acústica arquitectónica',href:'arquitectonica.html',image:'images/gallery/arq07.jpg',alt:'Instrumentación acústica en una sala de juntas con acabados de madera',description:'Diseño y acondicionamiento de salas de juntas, estudios, espacios comerciales y grandes recintos.',category:'Diseño'},
 {name:'Modelación acústica',href:'modelacion.html',image:'images/main-slider/image-4.jpg',alt:'Modelo de propagación sonora con mapas de niveles de ruido',description:'Análisis de escenarios actuales y predictivos para entender el comportamiento del sonido.',category:'Simulación'},
 {name:'Pruebas especiales',href:'pruebas.html',image:'images/gallery/NOM11-01.jpg',alt:'Equipo para pruebas de ruido en un entorno de trabajo',description:'Evaluaciones de aislamiento, absorción, reverberación y desempeño acústico de espacios y materiales.',category:'Evaluación'},
 {name:'Ensayos de aptitud',href:'ensayos.html',image:'images/gallery/NOM11-02.jpg',alt:'Técnico con equipos de medición acústica en una instalación industrial',description:'Programa de participación para laboratorios. Consulte los ensayos disponibles y su calendario.',category:'Laboratorios'},
 {name:'Capacitación',href:'capacitacion.html',image:'images/capacitacion2025/cap25_1.jpg',alt:'Programa de capacitación especializada de Spectrum',description:'Formación técnica en ruido, vibraciones, medición, evaluación y control acústico.',category:'Formación'},
 {name:'Protectores auditivos',href:'protectores.html',image:'images/protectores/PPROTECTORES AUD_IAS0325_page-0001.jpg',alt:'Información técnica sobre protectores auditivos de Spectrum',description:'Evaluación del desempeño de protectores auditivos para la reducción de la exposición al ruido.',category:'Protección auditiva'}
];
/** @type {Solution[]} */
const products = [
 {name:'SoundPLAN',href:'sound.html',image:'images/main-slider/image-4.jpg',alt:'Visualización de un mapa acústico en SoundPLAN',description:'Software para modelación, predicción y análisis del ruido.',category:'Software'},
 {name:'Cirrus Research',href:'cirrus.html',image:'images/resource/service-02.jpg',alt:'Instrumentos Cirrus Research en su estuche de transporte',description:'Instrumentación para medición de ruido ocupacional y ambiental.',category:'Instrumentación'},
 {name:'Cortinas acústicas',href:'cortinas.html',image:'images/gallery/CR1.jpg',alt:'Cortinas para tratamiento y control acústico',description:'Soluciones flexibles para el control acústico.',category:'Aislamiento'},
 {name:'Cabinas acústicas',href:'cabinas.html',image:'images/gallery/cab02.jpg',alt:'Cabina acústica con puerta y ventana',description:'Aislamiento y acondicionamiento para aplicaciones especializadas.',category:'Aislamiento'},
 {name:'Puertas acústicas',href:'puertas.html',image:'images/gallery/CR17.jpg',alt:'Puerta de aislamiento acústico',description:'Control de transmisión sonora en accesos.',category:'Aislamiento'}
];
const industries = [
 {name:'Industria',image:'images/main-slider/image-002.jpg',alt:'Medición junto a instalaciones industriales',description:'Ruido de procesos, maquinaria e instalaciones.',href:'control.html'},
 {name:'Oficinas y corporativos',image:'images/gallery/arq07.jpg',alt:'Sala de juntas con tratamiento acústico',description:'Espacios para conversar, concentrarse y trabajar.',href:'arquitectonica.html'},
 {name:'Arquitectura y recintos',image:'images/gallery/arq05.jpg',alt:'Recinto incluido en los proyectos acústicos de Spectrum',description:'Acondicionamiento y desempeño acústico de espacios.',href:'arquitectonica.html'},
 {name:'Entornos de trabajo',image:'images/gallery/NOM11-01.jpg',alt:'Medición acústica en un entorno laboral',description:'Evaluación de ruido y protección de la audición.',href:'protectores.html'}
];
/** No verified problem/solution/outcome case records supplied. Render only when complete. */
const cases = [];
const clients = [['20','Pemex'],['02','General Motors'],['13','Nissan'],['19','Johnson Controls'],['0000','Carso'],['32','Iberdrola México'],['17','Mabe'],['00','Televisa'],['000','Banco de México'],['5','BBVA'],['00000','Instituto Politécnico Nacional'],['37','SGS']].map(([file,name])=>({image:`images/clients/${file}.png`,name}));
module.exports={services,products,industries,cases,clients};
