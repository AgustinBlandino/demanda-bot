# API Endpoints

MVP expone un único endpoint. Sin auth, sin rate limiting, sin persistencia — recibe datos validados del formulario, ejecuta cálculos y genera el docx en la misma request.

Implementación: `src/app/api/demandas/generate/route.ts`.

---

## `POST /api/demandas/generate`

### Input (JSON body)

```ts
{
  demandaInput: DemandaInput,
  demandaFlags: DemandaFlags
}
```

Ver `specs/data-model.md` para la forma exacta de ambos tipos.

### Proceso

1. Validar `demandaInput` y `demandaFlags` con `demandaSchema` de `src/lib/validations.ts` (Zod). Si falla, responder 400.
2. Ejecutar `calcularDemanda` (`src/lib/calculations`) sobre `demandaInput`/`demandaFlags` para producir `DemandaCalculated` (ver `specs/calculations.md`).
3. Armar `DemandaOutput = { input, flags, calculated }`.
4. Pasar `DemandaOutput` a `src/lib/docx/generator.ts` para producir el `Document` y serializarlo a base64 (`Packer.toBase64String`).

### Output — éxito (200)

Se devuelve JSON con el `.docx` codificado en base64 — el cliente lo decodifica a un `Blob` y dispara la descarga (ver `specs/form-flow.md`, paso 10):

```ts
{
  success: true,
  docxBase64: string
}
```

El nombre de archivo (`Demanda_{ActorNombre}_{Fecha}.docx`) lo arma el cliente al descargar, no el servidor.

### Output — error (400 / 500)

```ts
{
  success: false,
  error: string
}
```

- `400` — validación de input falló (Zod). El mensaje de error debe ser legible para mostrar en el formulario (qué campo, qué falta).
- `500` — falla inesperada en cálculo o generación del documento.

### Fuera de alcance (V1)

No hay endpoints de historial, autenticación, ni gestión de casos guardados — cada request es independiente y stateless.
