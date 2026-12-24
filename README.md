# ClaraViva Herramientas

Herramientas online para autónomos y pequeños negocios en España, bajo la marca **ClaraViva**.

El código es abierto y se publica con licencia MIT. El sitio alojado de ClaraViva usa un modelo **open-core**: el modo gratuito tiene límites y el plan **Pro** desbloquea el resto.

Este repositorio **no está publicado** como producto en marcha hasta que el titular lo confirme. No configures cobros reales hasta entonces.

## Herramientas

1. **Calculadora de IVA e IRPF**: base, IVA (21/10/4/0), retención (15/7/0), recargo de equivalencia y cálculo inverso desde el total.
2. **Generador de facturas en PDF**: datos, líneas, logo, descarga y guardado local. No sustituye un software certificado Verifactu.
3. **Generador de códigos QR**: URL, texto, WhatsApp, WiFi y vCard.
4. **Calculadora de precios y márgenes**: coste, margen o markup, precio con y sin IVA. El punto de equilibrio es Pro.

Los datos de uso se quedan en el dispositivo (navegador). No hay cuentas de usuario.

## Planes

- **Gratis**: cada herramienta funciona con límites (historial corto, marca de agua y máximo 3 facturas, QR solo en PNG, márgenes básicos).
- **Pro**: sin marca de agua, facturas ilimitadas, logo, SVG, clientes y productos guardados, CSV y punto de equilibrio.

Los precios se cambian en un solo archivo: `src/config/pricing.ts`.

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

No despliegues ni publiques el sitio hasta que el titular lo confirme.

## Pagos y licencias

Los cobros usan un proveedor *merchant of record* para que el IVA y la facturación del cobro los gestione ese proveedor:

- Principal: Lemon Squeezy
- Alternativa: Gumroad

Configura las variables de `.env.example`:

1. Elige `PAYMENT_PROVIDER=lemonsqueezy` o `gumroad`.
2. Pega las URLs de checkout alojado.
3. Pega los identificadores de tienda, variante o producto. Van solo en el servidor.

Si faltan esas variables, los botones Pro muestran **Próximamente** y no se puede cobrar ni activar una licencia.

Las rutas `/api/license/*` y `/api/commerce` tienen límite de peticiones, tamaño máximo del cuerpo y tiempo máximo de espera hacia el proveedor. Los enlaces de checkout solo se aceptan si empiezan por `https://`.

La clave de licencia se comprueba en `/api/license/activate` y `/api/license/validate`. Nunca pongas claves de API en el código.

## Anuncios y afiliados

- Los anuncios están apagados. Solo aparecen si `NEXT_PUBLIC_ADS_ENABLED=true`.
- Los enlaces de afiliado se configuran con `NEXT_PUBLIC_AFFILIATE_LINKS` en JSON.

## Páginas legales

`/aviso-legal`, `/privacidad` y `/condiciones-de-venta` son **borradores** pendientes de revisión. Complétalos antes de publicar.

## Contribuir

Lee [CONTRIBUTING.md](CONTRIBUTING.md).

## Licencia

MIT. Consulta [LICENSE](LICENSE).
