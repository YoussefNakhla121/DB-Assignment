## queries.js

| # | Query | Operators | Index used |
|---|-------|-----------|------------|
| 1 | Products in a category | find | { category_id: 1, price: 1 } on products |
| 2 | Orders of one customer, newest first | find, sort | { customer_id: 1, order_date: -1 } on orders |
| 3 | Orders in October 2026 | $gte, $lt | None: the orders index starts with customer_id |
| 4 | Add 25 units to a product's stock | updateOne, $inc | Default _id index |
| 5 | Cancel a Pending order | updateOne, $set | Default _id index |
| 6 | Products priced 20 to 50 | $gte, $lte | None: the products index starts with category_id |

Assumptions:
- Only Pending orders can be cancelled. The order is kept and its status changes to "Cancelled".
- Query 5 changes order o8, so reports run after queries.js treat o8 as cancelled.
