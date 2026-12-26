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

Run `aggregations.js` after `queries.js`. The order summary includes all 20 orders. For the other three reports, we count `Completed` and `Pending` orders and exclude `Cancelled` orders. Every monetary calculation uses the embedded `unit_price` paid at purchase.

### 1. Order summary

Each row shows one order with its customer, date, items and total. `$lookup` joins the customer by ID and `$unwind` extracts the matching document. In `$project`, `$map` applies `$multiply` to each item's quantity and unit price, then `$sum` adds those amounts. `$sort` lists the oldest orders first, breaking ties by order ID.

| Order | Calculation | Total |
| --- | --- | ---: |
| `o1` | 10 × 74.99 + 5 × 49.99 + 2 × 19.99 | 1,039.83 |
| `o2` | 8 × 79.99 + 4 × 46.99 | 827.88 |

### 2. Customer spending

`$match` excludes cancelled orders. The first `$project` calculates each order total, and `$group` adds the totals and counts orders per customer. `$lookup` and `$unwind` retrieve the customer's name and email. The second `$project` selects the output fields. `$sort` ranks customers by spending, highest first, breaking ties by customer ID.

Ahmed Hassan (`c1`) leads the 10 customers with four orders totaling **3,153.51**. The first two reports use floating-point numbers, so `mongosh` can print extra digits such as `3153.5099999999998`. The examples here show amounts rounded to the nearest cent.

### 3. Sales per category

`$match` excludes cancelled orders and `$unwind` produces one row per item in the remaining orders. Two pairs of `$lookup` and `$unwind` link each item to its product and then to the product's category. `$group` totals quantities and revenue by category. `$project` selects the fields and rounds sales to two decimal places with `$round`. `$sort` ranks categories by sales, highest first, breaking ties by category ID.

| Category | Items sold | Total sales |
| --- | --- | --- |
| Electronics | 116 | 7,240.84 |
| Home and Kitchen | 7 | 350.93 |
| Books | 6 | 129.94 |
| Sports | 3 | 74.97 |
| Clothing | 1 | 22.99 |

### 4. Top-selling products

`$match` excludes cancelled orders and `$unwind` separates the items. `$group` adds quantities by product ID and `$sort` ranks products by units sold, breaking ties by product ID. Grouping first lets `$lookup` fetch each product once. `$unwind` extracts the product and `$project` returns its ID, name and quantity. Products with no counted sales are omitted.

Of the 12 products sold, Wireless Headphones lead with 67 units, followed by Bluetooth Speaker (31) and USB-C Charger (16).

### Check the results

The customer spending and category reports should agree on revenue. The category and product reports should agree on units sold. Query 5 cancels `o8`, removing 12 units worth 715.88 from these reports while keeping the order in the summary.

| When reports run | Orders counted | Units sold | Revenue |
| --- | ---: | ---: | ---: |
| Immediately after loading data | 17 | 145 | 8,535.55 |
| After all six queries (submission run) | 16 | 133 | 7,819.67 |

## Compass view

![The online_store database in MongoDB Compass](screenshots/compass_view.png)
