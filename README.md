# Online Store & Order Analytics System

SIS418 · MongoDB Project · Option 1

The `online_store` database tracks products, customers and orders. Each order preserves the price paid for every item so that later catalog changes leave historical totals unchanged.

## Run the project

> [!WARNING]
> Every run of `create_indexes.js` **deletes the entire `online_store` database** on the connected server. Use a disposable MongoDB instance. All scripts select `online_store` explicitly, even if you specify another database in the connection string.

With MongoDB running locally on port 27017 and `mongosh` installed, run these commands from the project directory in order. This creates the validator and indexes before loading any data.

```sh
mongosh --file create_indexes.js
mongosh --file insert_data.js
mongosh --file queries.js
mongosh --file aggregations.js
```

The loader deliberately tries to insert a product in a missing category. The message `Unknown category: cat99` is expected. The loader then prints counts for **5 categories, 12 products, 10 customers and 20 orders**.

The queries change stock and cancel an order. Running `queries.js` again adds another 25 units of stock. To reproduce the original results, start from the setup script on the disposable instance.

## Schema and design

The sample data uses short string IDs and spans August through December 2026. Categories load before products, and customers and products exist before orders are inserted.

| Collection | Fields | Relationship |
| --- | --- | --- |
| `categories` | `_id`, `name` | Many products can share a category. |
| `products` | `_id`, `name`, `category_id`, `price`, `stock` | `category_id` references `categories._id`. |
| `customers` | `_id`, `name`, `email` | One customer can place many orders. |
| `orders` | `_id`, `customer_id`, `order_date`, `status`, `items` | `customer_id` references `customers._id`. Each embedded item contains `product_id`, `quantity` and `unit_price`. |

**Embedding.** Items belong to a single order and are usually read together. Storing them in the order lets us calculate its total directly by summing `quantity × unit_price`. For example, order `o1` records 10 units of `p1` at 74.99 each, even though the catalog price is 79.99.

**Referencing.** Customers, products and categories are shared and can change independently. Each item references `products._id` through `product_id`. The store can update a product name or customer email in one place without rewriting old orders.

### Validation and consistency

- MongoDB's order validator requires a nonblank string `customer_id`, a BSON date for `order_date`, a status of `Pending`, `Completed` or `Cancelled`, and at least one embedded item.
- Every item requires a nonblank string `product_id`, a positive whole-number `quantity` and a nonnegative numeric `unit_price`. The writer supplies the price paid at purchase.
- The validator checks the structure of references. It cannot confirm that the referenced customer or product exists in another collection.
- In `insert_data.js`, `insertProduct()` requires a nonblank string `category_id` and looks up the category before inserting a product. Direct writes bypass this check, and deleting a category later can leave dangling references.

### Indexes

| Collection | Index | Purpose |
| --- | --- | --- |
| `customers` | `{ email: 1 }` (unique) | Reject duplicate email values. |
| `products` | `{ category_id: 1, price: 1 }` | Find products in one category and optionally narrow the price range. |
| `orders` | `{ customer_id: 1, order_date: -1 }` | Retrieve one customer's orders newest first. |

The compound indexes start with `category_id` and `customer_id`. A price-only or date-only filter skips that first field, so neither filter has a dedicated index.

## Queries and updates

These are the expected results of the first run of `queries.js` after loading the sample data. Both updates print the document before and after the change.

| # | Operation | Expected result | Relevant index |
| --- | --- | --- | --- |
| 1 | Look up Electronics and `find` products in that category | 4 products | Products by category and price |
| 2 | `find` orders for `c1` and `sort` by descending date | `o4`, `o3`, `o2`, `o1` | Orders by customer and date |
| 3 | Find October 2026 orders using `$gte` October 1 and `$lt` November 1 (UTC) | 9 orders | No dedicated date index |
| 4 | Restock `p1` using `updateOne` and `$inc` | Stock rises from 120 to 145 | Product `_id` |
| 5 | Cancel `o8` using `updateOne` and `$set` only if it is `Pending` | Order remains stored as `Cancelled` | Order `_id` |
| 6 | Find products priced from 20 through 50 using `$gte` and `$lte` | 6 products, cheapest first | No dedicated price index |

## Aggregation reports

Run `mongosh --file aggregations.js` after loading the sample data. It prints four reports. The figures below assume the four scripts were run once in order, so `o8` has already been cancelled by `queries.js`.

**Assumption:** cancelled orders are not sales, so reports 2, 3 and 4 exclude them. Pending orders are counted.

1. **Order summary.** `$lookup` joins each order to its customer, and `$unwind` extracts the matching customer. `$project` returns the customer's name and email, order date, embedded items and total. `$map` calculates each line amount from its purchase-time quantity and unit price, and `$sum` adds the line amounts. Results are ordered by date. Hand-check examples: `o1` totals 1,039.83 (10 × 74.99 + 5 × 49.99 + 2 × 19.99), and `o2` totals 827.88 (8 × 79.99 + 4 × 46.99).
2. **Customer spending.** `$match` excludes cancelled orders but includes Pending orders, which are not cancelled. `$project` calculates each order total using the embedded purchase-time prices. `$group` sums totals and counts orders per customer. `$lookup` and `$unwind` add customer details; `$sort` lists the highest spenders first.
3. **Sales per category.** Shows units sold and revenue for each category. `$match` removes cancelled orders. `$unwind` turns each embedded item into its own row. `$lookup` and `$unwind` join the product, then a second `$lookup` and `$unwind` join that product's category. `$group` sums quantities and `quantity × unit_price` per category, using purchase-time prices. `$project` names the fields and rounds sales to two decimals with `$round`. `$sort` puts the highest sales first.
4. **Top-selling products.** Ranks products by units sold. `$match` removes cancelled orders and `$unwind` separates the items. `$group` sums the quantity per `product_id`, and `$sort` ranks the totals from highest to lowest, using the product ID to break ties. `$lookup` and `$unwind` then add the product name, and `$project` selects the output fields. Grouping before the join means only one lookup per product. Products with no counted sales do not appear.

Expected output of report 3:

| Category | Items sold | Total sales |
| --- | --- | --- |
| Electronics | 116 | 7,240.84 |
| Home and Kitchen | 7 | 350.93 |
| Books | 6 | 129.94 |
| Sports | 3 | 74.97 |
| Clothing | 1 | 22.99 |

The top three products in report 4 are Wireless Headphones (67 units), Bluetooth Speaker (31) and USB-C Charger (16).

## Compass view

![The online_store database in MongoDB Compass](screenshots/compass_view.png)
