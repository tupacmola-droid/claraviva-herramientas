# Cómo contribuir

Gracias por querer mejorar ClaraViva Herramientas.

## Antes de empezar

1. Abre un issue describiendo el cambio.
2. Crea una rama a partir de `main`.
3. Instala dependencias con `npm install`.

## Comprobaciones

Antes de abrir un pull request, ejecuta:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

## Criterios

- La interfaz debe seguir en español.
- Los cálculos fiscales deben seguir siendo orientativos y llevar aviso.
- No añadas claves de API ni secretos al repositorio. Los datos públicos de Gumroad (URL y `product_id`) pueden ir en `src/config/pricing.ts`.
- Los precios se cambian solo en `src/config/pricing.ts`.
- Las páginas legales deben mantener el titular, el contacto y la nota visible de que el NIF se añadirá. No inventes un NIF.

## Licencia

Al contribuir, aceptas que tu aportación se publique con licencia MIT.
