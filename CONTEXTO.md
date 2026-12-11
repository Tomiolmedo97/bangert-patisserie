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
- `js/app.js` — Renderizado del catálogo, filtros por categoría con contadores, buscador sin sensibilidad a tildes, modal interactivo de personalización, carrito de pedido múltiple con persistencia en `localStorage` y generación dinámica de enlaces `https://wa.me/...`.
- `assets/images/` — Logo oficial y 18 fotografías reales descargadas del perfil de Instagram.
- `presupuestos/` — Aplicación paralela privada en `/presupuestos` (`index.html`, `styles.css`, `app.js`) con login, calculadora de costos por materia prima, gestión de insumos/precios e historial de presupuestos.
- `api/` — Vercel Functions (`api/presupuestos-auth.js`, `api/presupuestos-data.js`, `api/_lib/session.js`) para autenticación con cookies `HttpOnly` firmadas (HMAC-SHA256) y persistencia en **Vercel Blob privado** (`bangert-presupuestos-store`).
- `vercel.json` y `package.json` — Configuración de URLs limpias (`cleanUrls: true`) y dependencia `@vercel/blob`.

## 4. Funcionalidades Actuales (v2)
1. **Catálogo público con fotos reales** dividido en categorías: *Clásicas & Tartas*, *Cheesecakes*, *Personalizadas* y *Sin Azúcar*.
2. **Filtros por categoría y buscador en tiempo real.**
3. **Carrito / Pedido múltiple por WhatsApp:** agregado rápido desde cada tarjeta o personalizado desde el modal (tamaño `20 cm` / `26 cm`, cantidad y dedicatoria/aclaraciones por torta), drawer lateral persistido en `localStorage` con edición de tamaño/cantidad y envío del pedido completo en un solo mensaje formateado de WhatsApp (manteniendo la opción de pedir una sola torta directo desde el modal).
4. **Modal de detalle y personalización** para elegir tamaño (`20 cm` / `26 cm`), cantidad y aclaraciones/dedicatoria antes de sumar al pedido o enviar directamente por WhatsApp.
5. **Secciones informativas:** Tortas personalizadas y rellenos, guía *Cómo hacer tu pedido* (48 hs de anticipación, retiro en San Miguel) e *Historia* del emprendimiento.
6. **Taller de Presupuestos privado (`/presupuestos`):**
   - Acceso protegido con usuario y contraseña iniciales en variables de entorno privadas de Vercel (`PRESUPUESTOS_USER`, `PRESUPUESTOS_PASS`, `PRESUPUESTOS_SESSION_SECRET`), con opción de **cambiar contraseña desde el propio portal** (almacenada con hash `scrypt` + salt único en `presupuestos/auth.json` dentro de Vercel Blob privado).
   - Gestión de materias primas (envase, unidad `g`/`ml`/`u`, precio actual y cálculo automático por gramo/unidad).
   - Calculadora de tortas con insumos, deco/extras puntuales, % gastos operativos, mano de obra, % margen de ganancia y redondeo inteligente.
   - Historial sincronizado en la nube (Vercel Blob privado) con acciones de editar, recalcular a precios actuales, duplicar, exportar respaldo JSON y copiar presupuesto formateado para enviar al cliente por WhatsApp.

## 5. Pendientes / Próximas Mejoras
- [x] Configurar el número real de WhatsApp en `js/config.js` (`5491154048006`).
- [ ] Evaluar incorporación de precios o rangos orientativos por tamaño.
- [x] Agregar carrito / lista múltiple si se desea encargar más de una torta en un mismo mensaje de WhatsApp.
- [ ] Sumar más fotografías de catálogo, galería de clientes o sección de preguntas frecuentes (medios de pago, conservación, retiros).
