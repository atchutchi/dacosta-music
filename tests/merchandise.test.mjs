import test from 'node:test'
import assert from 'node:assert/strict'
import { availableEditions, editions } from '../lib/merchandise.ts'

const item = { slug: editions[0].slug, sizes: ['S', 'M'], stock_quantity: 3, stock_by_size: { S: 0, M: 3 }, price: 26.5 }

test('a montra usa o preço do catálogo e mantém a ordem das peças', () => {
  const other = { ...item, slug: editions[1].slug, stock_by_size: null, price: 41 }
  const visible = availableEditions([other, item])
  assert.deepEqual(visible.map(p => p.price), [26.5, 41])
  assert.deepEqual(visible.map(p => p.slug), editions.map(p => p.slug))
})

test('apenas promove produtos disponíveis com uma fotografia correspondente', () => {
  for (const change of [{ stock_quantity: 0 }, { stock_by_size: {S: 0, M: 0} }, { price: null }, { slug: 'unknown' }]) {
    assert.deepEqual(availableEditions([{ ...item, ...change }]), [])
  }
  assert.deepEqual(availableEditions([]), [])
  assert.equal(availableEditions([item]).length, 1)
})
