import Dexie, { type EntityTable } from 'dexie'
import type { Product, ShoppingItem, StockBatch } from './types'

export const db = new Dexie('grocery-stock') as Dexie & {
  products: EntityTable<Product, 'id'>
  batches: EntityTable<StockBatch, 'id'>
  shoppingItems: EntityTable<ShoppingItem, 'id'>
}

db.version(1).stores({
  products: 'id, name, location, category',
  batches: 'id, productId, expirationDate',
  shoppingItems: 'id, productId, checked',
})
