db = db.getSiblingDB("online_store");

// 1. All products in a selected category
const category = db.categories.findOne({ name: "Electronics" });
print("\n1. Products in " + category.name);
printjson(db.products.find({ category_id: category._id }).toArray());

// 2. Orders placed by a specific customer, newest first
print("\n2. Orders of customer c1");
printjson(db.orders.find({ customer_id: "c1" }).sort({ order_date: -1 }).toArray());

// 3. Orders within a date range (all of October 2026)
print("\n3. Orders in October 2026");
printjson(db.orders.find({
  order_date: { $gte: ISODate("2026-10-01"), $lt: ISODate("2026-11-01") }
}).sort({ order_date: 1 }).toArray());

// 4. Update the stock quantity of a product (restock 25 units)
print("\n4. Stock of p1 before");
printjson(db.products.findOne({ _id: "p1" }, { name: 1, stock: 1 }));
printjson(db.products.updateOne({ _id: "p1" }, { $inc: { stock: 25 } }));
print("Stock of p1 after");
printjson(db.products.findOne({ _id: "p1" }, { name: 1, stock: 1 }));

// 5. Cancel an order: only a Pending order can be cancelled
print("\n5. Order o8 before");
printjson(db.orders.findOne({ _id: "o8" }, { status: 1 }));
printjson(db.orders.updateOne(
  { _id: "o8", status: "Pending" },
  { $set: { status: "Cancelled" } }
));
print("Order o8 after");
printjson(db.orders.findOne({ _id: "o8" }, { status: 1 }));

// 6. Products with price between 20 and 50 (inclusive), cheapest first
print("\n6. Products priced 20 to 50");
printjson(db.products.find({ price: { $gte: 20, $lte: 50 } }).sort({ price: 1 }).toArray());
