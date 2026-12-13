# Admin: buscador único, carga manual y ganancia en presupuestos

Objetivo: unificar los buscadores del panel admin (Presupuestos, Combos, Pedidos) en un componente único que busque por nombre, categoría y marca; agregar carga manual de productos en Presupuestos; mostrar total base y ganancia en tiempo real en Presupuestos (solo pantalla, nunca en el PDF).
Branch: main (sin commit hasta confirmación del usuario). Delivery: single-pr. Test runner: no hay framework de tests; verificación = `npm run lint` + `npm run build` + prueba manual.

## Specs

S1. **Buscador único reutilizable** en Presupuestos, Combos y Pedidos.
- Un solo componente compartido (`src/components/admin/ProductSearch.jsx`), mismo markup, mismo estilo y mismo comportamiento en las tres secciones.
- Click en un resultado agrega el producto al builder y limpia el input; se eliminan los botones "Agregar" y la selección previa de Presupuestos/Pedidos.
- Filtra solo productos activos (`state === true`).
- Coincide por **nombre, categoría o marca**, sin distinguir mayúsculas ni acentos; con varios términos, todos deben aparecer (AND).
- Cada resultado muestra el nombre y una línea secundaria `categoría · marca` (marca solo si existe).
- Sin texto muestra el catálogo activo completo en lista scrolleable.
- Sin resultados: `Sin resultados para "<término>"`.
- Placeholder exacto: `Buscar por nombre, categoría o marca…`.
- Label exacto: `Producto del catálogo`.

S2. **Carga manual de producto en Presupuestos** (igual a Combos).
- Formulario con nombre, precio de venta y botón `Agregar`.
- Validaciones exactas: `Ingresá el nombre del producto.` y `Ingresá un precio de venta mayor a $0.`
- El ítem manual se puede agregar varias veces (no dedupea), ajustar cantidad y quitar; muestra badge `Manual`.
- El PDF del presupuesto incluye los ítems manuales con su nombre y precio de venta.

S3. **Total base y ganancia en tiempo real en Presupuestos** (como Combos).
- `Total base` = suma de `base_price × quantity` de productos del catálogo; los manuales aportan $0.
- `Ganancia` = total del presupuesto (venta) − total base; se recalcula con cada alta, baja o cambio de cantidad.
- Solo se muestra en la pantalla del admin; el PDF nunca incluye costo ni ganancia.

S4. **Warning de costo faltante** en `BudgetItem`: si un producto del catálogo no tiene `base_price`, mostrar `$0 ⚠️` con title `Precio base no disponible`, consistente con Combos.

S5. **Sin regresiones** en Combos y Pedidos: guardados en localStorage, PDFs/detalle, cantidades y quitado siguen funcionando.

S6. **Limpieza**: `Nuevo presupuesto`, `Nuevo combo` y `Nuevo pedido` vacían los ítems y también el formulario manual. No queda CSS muerto de los pickers/formularios reemplazados.

S7. **Accesibilidad**: label asociado al input, cierre al click/tap afuera (`pointerdown`), nombre accesible en el input de precio del formulario manual, error anunciado con `role="alert"` y asociado a ambos campos. Sin roles ARIA a medio implementar (nada de `aria-expanded` sin patrón combobox completo, ni `option` anidando `button`).

S8. **Sin dependencias nuevas**; comentarios y estilos consistentes con el proyecto.

S9. **Verificación**: `npm run lint` y `npm run build` sin errores. No hay framework de tests unitarios (excepción documentada); se verifica manualmente en navegador.

S10. **Empresa fija en el PDF**: todos los presupuestos se emiten a nombre de `Audio Gem`. El input de Empresa es fijo y de solo lectura, y el PDF siempre imprime `Audio Gem` en el encabezado.

## Tasks

| ID | Specs | Ruta | Estado | Evidencia |
| --- | --- | --- | --- | --- |
| T1 | S1, S2, S7 | inline (componentes compartidos) | done | Creados `ProductSearch.jsx/css`, `ManualProductForm.jsx/css`, `filterCatalogProducts.js` |
| T2 | S2, S3, S4, S6 | inline (delegación rechazada por permisos) | done | `useBudget`, `BudgetBuilder`, `BudgetItem`, `BudgetSummary` + CSS |
| T3 | S1, S5, S6 | inline (delegación rechazada por permisos) | done | `ComboBuilder`, `OrderBuilder` + CSS |
| T4 | S9 | inline (seam check) | done | `npm run build` OK; lint dirigido con 3 errores preexistentes; pruebas del filtro 7/7 |
| T5 | S9 | manual en navegador | pending | Requiere `npm run dev` y recorrido visual del usuario |

## Log

L1 (usuario): "Quiero meter una nueva funcionalidad en el panel admin. Me gustaria que todos buscadores de cada seccion del panel admin busque por categoria - Marca y nombre del producto. Quiero que todos los buscadores sean iguales y se reutilice el mimso pata todos. Y que en la seccion de presupuestos haya un campo en el cual se pueda hacer la carga de un producto manualmente ingresando el nombre y el precio de venta de ese producto, como tiene la seccion de combos. Primero hagamos el plan y luego tocamos codigo"

L2 (usuario): "quiero agregar una cosita mas en la seccion de presupuestos. Quiero que se agregue solo para el usuario que este haciendo el presupuesto, que se muestre en tiempo real la ganancia que se va a tener en ese presupuesto como se hace en la seccion de combos."

L3 (usuario): "confirmo. si el cambio es muy grande, delega tareas. Usa los patrones de diseño DRY-KISS-YAGNI en el caso de que sea sumamente NECESARIO."

L4 (análisis): Estado inicial verificado. 3 buscadores duplicados (`BudgetBuilder.jsx:45-54` busca nombre+descripción con selección+Agregar; `ComboBuilder.jsx:60-69` busca nombre+categoría con click-to-add y form manual; `OrderBuilder.jsx:60-69` busca nombre+categoría con selección+Agregar y form manual). `ALL_PRODUCTS` (`products-all.js:3218`) expone `name`, `category`, `brand` (nullable), `price`, `base_price`, `state`. `useBudget.js` no tiene items manuales ni costo; `BudgetSummary.jsx` solo muestra total. Combos calcula `profit = finalPrice - totalBasePrice` (`ComboSummary.jsx:36-41,93-98`).

L5 (decisión): implementación dividida en T1 (compartidos, inline), T2 y T3 (writers paralelos con superficies disjuntas), T4 (seam check del padre). Sin commit hasta que el usuario lo pida; el árbol ya tiene cambios previos del usuario que no deben tocarse.

L6 (bloqueo de delegación): los dos `subagent` fueron rechazados por permisos del runtime (`Permission denied: subagent`). Se implementó inline con las mismas superficies previstas, sin ampliar alcance.

L7 (verificación): `npm run build` OK (3.87s). `npx eslint src/components/admin src/pages/Admin` reporta 3 errores preexistentes, ninguno introducido por esta feature: `budgetPdf.js:305` (`footerHeight` sin uso), `ComboDetailModal.jsx:11` y `ComboBuilder.jsx:11` (`motion` falso positivo; el uso `<motion.li>` es idéntico a HEAD). Prueba funcional de `filterCatalogProducts` con Node: 7/7 PASS (marca, categoría, nombre, multi-término, acentos, inactivos excluidos, vacío). El mapeo del PDF coincide con la firma de `buildBudgetPdf` (`name`, `price`, `quantity`, `subtotal`). Queda pendiente la verificación visual en navegador (T5).

L8 (corrección propia): el markup inicial del buscador usaba `role="option"` anidando un `button` (ARIA inválido, flag de nested-interactive). Se quitaron `role="listbox"`/`option` y queda lista semántica + botones; se agregó `aria-label="Precio"` al input de precio del form manual. Re-verificación: `npx eslint` sobre los tres archivos compartidos → exit 0; `npm run build` → OK (4.11s).

L9 (review del pre-commit hook): el hook GGA corre un agente de review y dio `STATUS: FAILED` por dos hallazgos válidos: (1) `components/admin/ProductSearch` importaba de `pages/Admin/utils/` — dirección de dependencia invertida; el util se movió a `src/utils/filterCatalogProducts.js` con export nombrado y `@typedef CatalogProduct`; (2) JSDoc vago en los contratos compartidos. Se aplicaron además los no-bloqueantes baratos: `pointerdown` en vez de `mousedown`, sin `aria-expanded`/`aria-controls` a medio implementar, error asociado a ambos campos y limpiado al editar, precio ya trimeado antes de `onAdd`.

L10 (edición del usuario): el input de Empresa del presupuesto quedó fijo con `value='Audio Gem'` y `readOnly`; el estado `company` y su aparición en `header` se eliminaron. `budgetPdf.js:139` omite la línea de empresa si `header.company` no viene, así que el PDF deja de imprimirla. Se mantiene tal como el usuario lo pidió.

L11 (bloqueo del hook): GGA v2.10.1 con `STRICT_MODE="true"` no logra parsear el veredicto porque el agente de opencode streaméa actividad de herramientas antes del `STATUS:`, y el parser solo mira las primeras 30 líneas. Ambos commits fallaron con `Could not determine review status — ambiguous response`, aunque el veredicto existía. Pendiente decisión del usuario sobre cómo commitear sin saltear su gate sin permiso.

L12 (requisito nuevo del usuario): "quiero que arregles el tema de que el PDF no imprime el nombre de la Empresa. Mi idea era que el nombre de la empresa sea 'Audio Gem' en cualquier presupuesto de ahora en mas." Se agregó S10: `handleDownload` arma `header.company = 'Audio Gem'` y el mensaje de validación ya solo pide la fecha. El input queda como lo dejó el usuario.

L13 (cierre del hook): el usuario abortó el arreglo de GGA ("abortemos el proceso de arreglar GGA, commitea con -n"). Se revirtió `.gga` a HEAD y se eliminó el agente `.opencode/agents/gga-reviewer.md` creado para la prueba; los commits restantes se hacen con `git commit -n`. Durante el proceso el usuario además creó los commits `64e58bd` y `eb2da92` (incluyen `BudgetBuilder.jsx` y `ProductSearch`), así que las unidades restantes se ajustaron a ese nuevo estado.
