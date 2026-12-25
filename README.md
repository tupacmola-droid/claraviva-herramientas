# ClaraViva Herramientas

Herramientas online para autónomos y pequeños negocios en España, bajo la marca **ClaraViva**.

El código es abierto y se publica con licencia MIT. El sitio alojado de ClaraViva usa un modelo **open-core**: el modo gratuito tiene límites y el plan **Pro** desbloquea el resto.

## Herramientas

1. **Calculadora de IVA e IRPF**: base, IVA (21/10/4/0), retención (15/7/0), recargo de equivalencia y cálculo inverso desde el total.
2. **Generador de facturas en PDF**: datos, líneas, logo, descarga y guardado local. No sustituye un software certificado Verifactu.
3. **Generador de códigos QR**: URL, texto, WhatsApp, WiFi y vCard.
4. **Calculadora de precios y márgenes**: coste, margen o markup, precio con y sin IVA. El punto de equilibrio es Pro.

Los datos de uso se quedan en el dispositivo (navegador). No hay cuentas de usuario.

## Planes

- **Gratis**: cada herramienta funciona con límites (historial corto, marca de agua y máximo 3 facturas, QR solo en PNG, márgenes básicos).
- **Pro**: sin marca de agua, facturas ilimitadas, logo, SVG, clientes y productos guardados, CSV y punto de equilibrio.

Los precios y el producto público de Gumroad se cambian en `src/config/pricing.ts`.

- Pro mensual: 4,99 € IVA incluido
- Pro anual: 39 € IVA incluido

## Cómo ejecutarlo en local

Necesitas Node.js 20.9 o superior.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

Otras órdenes:

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm start
```

## Despliegue

La aplicación es Next.js. Puede desplegarse en cualquier hosting compatible con Node.js, porque la verificación de licencias usa rutas de servidor.

## Pagos y licencias

Los pagos se procesan de forma segura por **Gumroad**, que actúa como vendedor y gestiona los impuestos.

El producto de membresía es **ClaraViva Herramientas Pro**. Los botones mensual y anual abren el checkout de Gumroad. Los valores públicos (URL y `product_id`) están en `src/config/pricing.ts`, así que funcionan sin variables de entorno. `.env.example` documenta los overrides opcionales.

La clave de licencia se comprueba en el servidor con el endpoint público de Gumroad `POST https://api.gumroad.com/v2/licenses/verify`. No hace falta una clave de API. Una licencia no es válida si la verificación no tiene éxito, si la compra está reembolsada o con cargo revertido, o si la suscripción ya ha terminado. Una cancelación o un cobro fallido no quitan Pro hasta que acaba el periodo ya pagado o la prueba gratuita.

Las rutas `/api/license/*` y `/api/commerce` tienen límite de peticiones, tamaño máximo del cuerpo y tiempo máximo de espera hacia el proveedor. Los enlaces de checkout solo se aceptan si empiezan por `https://`.

La licencia validada se guarda en el dispositivo y se vuelve a comprobar al cargar la página, como máximo una vez al día. Nunca pongas claves de API en el código.

## Anuncios y afiliados

- Los anuncios están apagados. Solo aparecen si `NEXT_PUBLIC_ADS_ENABLED=true`.
- Los enlaces de afiliado se configuran con `NEXT_PUBLIC_AFFILIATE_LINKS` en JSON.

## Páginas legales

`/aviso-legal`, `/privacidad` y `/condiciones-de-venta` recogen el titular, el contacto y las condiciones del plan Pro.

## Contribuir

Lee [CONTRIBUTING.md](CONTRIBUTING.md).

## Licencia

MIT. Consulta [LICENSE](LICENSE).
