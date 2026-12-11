/**
 * Configuración principal de Bangert Patisserie
 * ---------------------------------------------
 * Para activar el número real de WhatsApp, reemplazá `whatsappNumber`
 * con el número en formato internacional sin "+", espacios ni guiones.
 * Ejemplo Argentina (Buenos Aires): "5491112345678"
 */
window.BANGERT_CONFIG = {
  brandName: 'Bangert Patisserie',
  tagline: 'Pastelería Artesanal',
  location: 'San Miguel, Buenos Aires',
  instagramHandle: '@bangert.patisserie',
  instagramUrl: 'https://www.instagram.com/bangert.patisserie/',
  founderHandle: '@celuubangert',
  founderEducation: 'Egresada en EAG',
  anticipationHours: 48,

  // TODO: Reemplazar con el número real de WhatsApp (código de país + 9 + código de área + número)
  whatsappNumber: '5491100000000',

  // Tamaños disponibles y porciones aproximadas
  sizes: [
    { id: '20cm', label: '20 cm', servings: '10 a 12 porciones' },
    { id: '26cm', label: '26 cm', servings: '16 a 20 porciones' },
  ],

  // Rellenos habituales para tortas personalizadas
  customFillings: [
    'Dulce de leche',
    'Crema Bariloche',
    'Crema Bariloche con chips de chocolate blanco',
    'Crema chantilly con frutillas',
    'Crema chantilly con durazno',
    'Dulce de leche con merengue',
  ],
};
