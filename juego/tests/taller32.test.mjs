import assert from 'node:assert/strict'
import { CATALOGO, METROS, TOPE, caminar, comprar, completa, inicial, leer, crearTaller32 } from '../taller32.mjs'
const e = inicial(); let f = 0; for (let i = 0; i < 1000; i++) if (caminar(e, .25, 4) === 'ficha') f++
assert.equal(f, 2); assert.equal(e.saldo, 3); assert.ok(Math.abs(e.metros - 50) < 1e-6)
for (const d of [0, -1, 3, NaN, Infinity, undefined]) { const a = { ...e }; caminar(e, d, 4); assert.deepEqual(e, a) }
assert.ok(comprar(e, 3, 3)); assert.equal(e.saldo, 0); assert.ok(comprar(e, 3, 3)); assert.equal(e.saldo, 0); assert.ok(!comprar(e, 0, 1)); assert.equal(e.compras, 8)
const m = { saldo: TOPE, compras: 0, metros: 0 }; caminar(m, 1, 4); assert.equal(m.metros, 0)
for (const x of [null, '{', '[]', '{"saldo":99,"compras":0,"metros":0}', '{"saldo":1,"compras":16,"metros":0}', '{"saldo":1,"compras":0,"metros":100}', '{"saldo":1.5,"compras":0,"metros":0}']) assert.deepEqual(leer(x, 4), inicial(), x)
assert.deepEqual(leer('{"saldo":2,"compras":15,"metros":9.5}', 4), { saldo: 2, compras: 15, metros: 9.5 }); assert.ok(completa({ compras: 15 }, 4))
const nombres = Object.values(CATALOGO).flat().map(x => x[0]); assert.equal(new Set(nombres).size, 12) // ningún artista repite diseño
const roto = { getItem() { throw Error() }, setItem() { throw Error() } }; assert.doesNotThrow(() => { const t = crearTaller32({ num: '27', poner() { }, almacen: roto }); for (let i = 0; i < METROS; i++) t.caminar(1) })
const g = {}, al = { getItem: k => g[k] ?? null, setItem: (k, v) => { g[k] = v } }; let avisos = 0; const t = crearTaller32({ num: '509', poner() { }, avisar: () => avisos++, almacen: al }); for (let i = 0; i < 101; i++) t.caminar(1); assert.equal(avisos, 1); assert.equal(JSON.parse(g['taller.v1.509']).saldo, 2); assert.equal(g['taller.v1.27'], undefined)
console.log('taller32 OK')
