# Contexto del Proyecto — Bangert Patisserie

## 1. Descripción General
Sitio web responsive de estilo minimalista y estética de pastelería artesanal para **Bangert Patisserie** (`@bangert.patisserie`), emprendimiento de tortas y pastelería a pedido ubicado en **San Miguel, Buenos Aires**.

- **Instagram oficial:** https://www.instagram.com/bangert.patisserie/
- **Fundadora:** `@celuubangert` (Egresada en EAG — Escuela Argentina de Gastronomía)
- **URL de producción (Vercel):** https://bangert-patisserie.vercel.app

## 2. Identidad Visual
Paleta y tipografía derivadas directamente del logo oficial (`assets/images/logo-bangert.jpg`):
- **Fondo principal (Crema porcelana):** `#FAF6F2`
- **Superficie marca (Rosa empolvado / Nude del logo):** `#F4E3D7`
- **Acento principal (Cacao):** `#8C5A3C`
- **Texto principal (Espresso):** `#362319`
- **Texto secundario (Taupe):** `#735D50`
- **Tipografías:** `Cormorant Garamond` (títulos editoriales serif) + `Plus Jakarta Sans` (cuerpo e interfaz).

## 3. Arquitectura y Archivos
Proyecto estático liviano sin pasos de build (HTML5 + CSS3 + JavaScript vanilla), pensado para carga rápida, mantenimiento sencillo y despliegue directo en Vercel:

- `index.html` — Estructura principal, SEO básico, favicon con el logo real, secciones de Hero, Catálogo, Personalizadas, Cómo pedir, Historia, Footer y Modal de pedido.
- `css/styles.css` — Sistema de diseño completo y estilos responsive (desktop, tablet y móvil).
- `js/config.js` — Configuración centralizada: número de WhatsApp (`whatsappNumber`), redes sociales, tamaños (`20 cm` y `26 cm`) y rellenos de tortas personalizadas.
- `js/products.js` — Catálogo de 18 tortas reales con fotos locales, categorías, diámetros y descripciones basadas en las publicaciones de Instagram.
- `js/app.js` — Renderizado del catálogo, filtros por categoría con contadores, buscador sin sensibilidad a tildes, modal interactivo de personalización y generación dinámica de enlaces `https://wa.me/...`.
- `assets/images/` — Logo oficial y 18 fotografías reales descargadas del perfil de Instagram.

## 4. Funcionalidades Actuales (v1)
1. **Catálogo con fotos reales** dividido en categorías: *Clásicas & Tartas*, *Cheesecakes*, *Personalizadas* y *Sin Azúcar*.
2. **Filtros por categoría y buscador en tiempo real.**
3. **Pedido directo por WhatsApp** desde cada tarjeta del catálogo con mensaje prearmado.
4. **Modal de detalle y personalización** para elegir tamaño (`20 cm` / `26 cm`), ingresar nombre, fecha estimada (mínimo 48 hs de anticipación) y aclaraciones/dedicatoria antes de abrir WhatsApp.
5. **Secciones informativas:** Tortas personalizadas y rellenos, guía *Cómo hacer tu pedido* (48 hs de anticipación, retiro en San Miguel) e *Historia* del emprendimiento.

## 5. Pendientes / Próximas Mejoras
- [ ] Configurar el número real de WhatsApp en `js/config.js` (actualmente tiene el placeholder `5491100000000`).
- [ ] Evaluar incorporación de precios o rangos orientativos por tamaño.
- [ ] Agregar carrito / lista múltiple si se desea encargar más de una torta en un mismo mensaje de WhatsApp.
- [ ] Sumar más fotografías de catálogo, galería de clientes o sección de preguntas frecuentes (medios de pago, conservación, retiros).
