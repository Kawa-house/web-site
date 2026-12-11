# KAWA — Plantilla con catálogo JSON

## Archivos
- index.html: diseño y plantilla reutilizable de tarjeta (`product-template`).
- styles.css: presentación adaptable a celulares.
- app.js: carga, valida y muestra productos, filtros, fichas y galería.
- productos.json: única fuente de los productos. Edita este archivo para cambiar el catálogo.
- assets/: imágenes. Se incluyen las cuatro imágenes originales de KAWA.

## Abrir y probar
Descomprime el ZIP completo. No abras index.html con doble clic: los navegadores restringen fetch de JSON mediante file://.
Desde esta carpeta ejecuta, si tienes Python 3:

    python3 -m http.server 8000 --bind 127.0.0.1

En Windows también puedes usar `py -m http.server 8000 --bind 127.0.0.1`.
Abre http://localhost:8000. Alternativamente, usa Live Server de VS Code.
Para publicar, sube index.html, styles.css, app.js, productos.json y assets/ a la carpeta pública de tu hosting, manteniendo su estructura. Se necesita hosting web; comprar el dominio por sí solo no lo proporciona.

## Añadir o modificar un producto
Abre productos.json en un editor de texto. El archivo es un arreglo JSON de objetos. Duplica un objeto, separa con coma, asigna un ID único y modifica sus campos. Usa comillas dobles; no se permiten comentarios ni coma después del último elemento. Guarda en UTF-8. Recarga la página tras subir el JSON y las nuevas imágenes. No necesitas modificar HTML ni JavaScript.

Ejemplo de estructura (datos ficticios: NO son especificaciones confirmadas de KAWA):

```json
{
  "ID": "ABCD",
  "Nombre": "Mi pieza",
  "categoria": "lavamanos",
  "fotos": ["assets/p1.avif", "assets/p2.avif"],
  "precio": 100000,
  "nota": "Descripción de la pieza",
  "material": "Basalto",
  "peso": 40,
  "tamaño": [50, 50, 15],
  "moneda": "CRC",
  "ivaIncluido": true,
  "iva": 13,
  "pagos": {"tarjeta": "", "crypto": ""}
}
```

- ID y Nombre: textos obligatorios; ID debe ser único.
- categoria: `lavamanos` o `mesas`. Si se omite, se usa lavamanos.
- fotos: arreglo no vacío de rutas relativas al HTML o URL HTTPS. Acepta formatos que soporte el navegador: PNG, JPG, WebP, AVIF. La primera foto es la portada; las demás aparecen como miniaturas en la ficha. Los archivos actuales son collages originales, una imagen por pieza. Para vistas separadas agrega nuevas fotos al arreglo.
- precio: número en colones, sin símbolos ni separadores. No se calcula a partir de otro precio.
- nota: descripción, texto plano (no HTML).
- material: tipo de piedra confirmado; actualmente `Piedra natural` porque no se confirmó una especie.
- peso: número en kg, o null si no está confirmado.
- tamaño: [largo, ancho, alto] en cm, o null si no está confirmado.
- moneda: CRC por defecto.
- ivaIncluido: true por defecto. Con true NO se suma nuevamente el impuesto.
- iva: porcentaje, 13 por defecto; solo informa la condición fiscal.
- pagos.tarjeta: enlace HTTPS real de cobro con tarjeta o PayPal.
- pagos.crypto: enlace HTTPS real de un proveedor de pago crypto.

El catálogo actual conserva los cuatro lavamanos a ₡100.000 por unidad, IVA del 13% incluido. Peso y medidas quedan en null. Mesas queda vacía hasta añadir artículos de esa categoría.
La portada toma automáticamente el primer producto del arreglo. El contador y las fichas se generan desde el JSON; no hay precios ni nombres de piezas escritos en el HTML.

## Pagos y límites
Los enlaces están vacíos y no se procesan cobros. No agregues contraseñas, claves API ni claves privadas al JSON: es un archivo público en una tienda publicada. Verifica que el importe del enlace de pago coincida con el producto y que el envío esté acordado. El sitio no incluye inventario, carrito, registro de pedidos, confirmación automática de pago ni facturación electrónica.
Para adaptar a Shopify, el ingeniero debe integrar la plantilla con Liquid y el catálogo/checkout de Shopify. Esta carpeta es una web estática, no un tema Shopify instalable.

## Comportamiento de errores
Si el JSON no carga o contiene un registro inválido, la página muestra un aviso y un botón para reintentar. Consulta la consola del navegador para conocer el campo incorrecto. El JSON se solicita sin caché para reflejar la versión servida. Usa un alojamiento que sirva productos.json como application/json; no redirijas esa ruta a index.html.
