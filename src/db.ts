import Dexie, { type EntityTable } from 'dexie'
import type { Product, Recipe, ShoppingItem, StockBatch } from './types'

export const db = new Dexie('grocery-stock') as Dexie & {
  products: EntityTable<Product, 'id'>
  batches: EntityTable<StockBatch, 'id'>
  shoppingItems: EntityTable<ShoppingItem, 'id'>
  recipes: EntityTable<Recipe, 'id'>
}

db.version(1).stores({
  products: 'id, name, location, category',
  batches: 'id, productId, expirationDate',
  shoppingItems: 'id, productId, checked',
})

db.version(2).stores({
  products: 'id, name, location, category',
  batches: 'id, productId, expirationDate',
  shoppingItems: 'id, productId, checked',
  recipes: 'id, name',
})
