db = db.getSiblingDB("online_store");

// Add categories before products so product references can be checked.
db.categories.insertMany([
  { _id: "cat1", name: "Electronics" },
  { _id: "cat2", name: "Home and Kitchen" },
  { _id: "cat3", name: "Books" },
  { _id: "cat4", name: "Sports" },
  { _id: "cat5", name: "Clothing" }
]);

function insertProduct(p) {
  if (typeof p.category_id !== "string" || !p.category_id.trim())
    throw new Error("Category ID must be a nonblank string");
  if (!db.categories.findOne({ _id: p.category_id }))
    throw new Error("Unknown category: " + p.category_id);
  db.products.insertOne(p);
}

// Insert products one at a time through the category check.
insertProduct({ _id: "p1", name: "Wireless Headphones", category_id: "cat1", price: 79.99, stock: 120 });
insertProduct({ _id: "p2", name: "Bluetooth Speaker", category_id: "cat1", price: 49.99, stock: 90 });
insertProduct({ _id: "p3", name: "USB-C Charger", category_id: "cat1", price: 19.99, stock: 200 });
insertProduct({ _id: "p4", name: "Coffee Maker", category_id: "cat2", price: 64.99, stock: 35 });
insertProduct({ _id: "p5", name: "Chef Knife", category_id: "cat2", price: 34.99, stock: 50 });
insertProduct({ _id: "p6", name: "Everyday Cookbook", category_id: "cat3", price: 24.99, stock: 70 });
insertProduct({ _id: "p7", name: "Mystery Novel", category_id: "cat3", price: 14.99, stock: 110 });
insertProduct({ _id: "p8", name: "Yoga Mat", category_id: "cat4", price: 29.99, stock: 45 });
insertProduct({ _id: "p9", name: "Water Bottle", category_id: "cat4", price: 18.99, stock: 80 });
insertProduct({ _id: "p10", name: "Cotton T-Shirt", category_id: "cat5", price: 22.99, stock: 100 });
insertProduct({ _id: "p11", name: "Fitness Tracker", category_id: "cat1", price: 89.99, stock: 40 });
insertProduct({ _id: "p12", name: "Travel Guide", category_id: "cat3", price: 21.99, stock: 55 });

db.customers.insertMany([
  { _id: "c1", name: "Ahmed Hassan", email: "ahmed.hassan@example.com" },
  { _id: "c2", name: "Mariam Mahmoud", email: "mariam.mahmoud@example.com" },
  { _id: "c3", name: "Omar Ali", email: "omar.ali@example.com" },
  { _id: "c4", name: "Nour El Din", email: "nour.eldin@example.com" },
  { _id: "c5", name: "Youssef Ibrahim", email: "youssef.ibrahim@example.com" },
  { _id: "c6", name: "Salma Mostafa", email: "salma.mostafa@example.com" },
  { _id: "c7", name: "Karim Abdelrahman", email: "karim.abdelrahman@example.com" },
  { _id: "c8", name: "Farah Khaled", email: "farah.khaled@example.com" },
  { _id: "c9", name: "Tarek Abdelaziz", email: "tarek.abdelaziz@example.com" },
  { _id: "c10", name: "Dina Fathy", email: "dina.fathy@example.com" }
]);

// Order prices reflect the price charged when the order was placed.
db.orders.insertMany([
  {
    _id: "o1", customer_id: "c1", order_date: ISODate("2026-09-02T10:00:00Z"), status: "Completed",
    items: [
      { product_id: "p1", quantity: 10, unit_price: 74.99 },
      { product_id: "p2", quantity: 5, unit_price: 49.99 },
      { product_id: "p3", quantity: 2, unit_price: 19.99 }
    ]
  },
  {
    _id: "o2", customer_id: "c1", order_date: ISODate("2026-10-01T12:30:00Z"), status: "Completed",
    items: [
      { product_id: "p1", quantity: 8, unit_price: 79.99 },
      { product_id: "p2", quantity: 4, unit_price: 46.99 }
    ]
  },
  {
    _id: "o3", customer_id: "c1", order_date: ISODate("2026-10-04T09:15:00Z"), status: "Completed",
    items: [
      { product_id: "p1", quantity: 7, unit_price: 77.99 },
      { product_id: "p3", quantity: 3, unit_price: 19.99 }
    ]
  },
  {
    _id: "o4", customer_id: "c1", order_date: ISODate("2026-10-07T16:00:00Z"), status: "Completed",
    items: [
      { product_id: "p1", quantity: 6, unit_price: 79.99 },
      { product_id: "p2", quantity: 4, unit_price: 49.99 }
    ]
  },
  {
    _id: "o5", customer_id: "c2", order_date: ISODate("2026-10-10T11:00:00Z"), status: "Completed",
    items: [
      { product_id: "p1", quantity: 9, unit_price: 75.99 },
      { product_id: "p2", quantity: 5, unit_price: 49.99 },
      { product_id: "p3", quantity: 2, unit_price: 18.99 }
    ]
  },
  {
    _id: "o6", customer_id: "c3", order_date: ISODate("2026-10-12T14:20:00Z"), status: "Completed",
    items: [
      { product_id: "p1", quantity: 8, unit_price: 79.99 },
      { product_id: "p2", quantity: 4, unit_price: 44.99 },
      { product_id: "p3", quantity: 2, unit_price: 19.99 }
    ]
  },
  {
    _id: "o7", customer_id: "c4", order_date: ISODate("2026-10-15T08:45:00Z"), status: "Completed",
    items: [
      { product_id: "p1", quantity: 7, unit_price: 78.99 },
      { product_id: "p2", quantity: 3, unit_price: 49.99 },
      { product_id: "p3", quantity: 3, unit_price: 19.99 }
    ]
  },
  {
    _id: "o8", customer_id: "c5", order_date: ISODate("2026-10-18T13:10:00Z"), status: "Pending",
    items: [
      { product_id: "p1", quantity: 6, unit_price: 79.99 },
      { product_id: "p2", quantity: 4, unit_price: 48.99 },
      { product_id: "p3", quantity: 2, unit_price: 19.99 }
    ]
  },
  {
    _id: "o9", customer_id: "c6", order_date: ISODate("2026-10-22T17:00:00Z"), status: "Completed",
    items: [
      { product_id: "p1", quantity: 5, unit_price: 76.99 },
      { product_id: "p2", quantity: 3, unit_price: 49.99 },
      { product_id: "p3", quantity: 2, unit_price: 19.99 }
    ]
  },
  {
    _id: "o10", customer_id: "c7", order_date: ISODate("2026-11-02T10:30:00Z"), status: "Completed",
    items: [
      { product_id: "p1", quantity: 4, unit_price: 79.99 },
      { product_id: "p2", quantity: 3, unit_price: 49.99 },
      { product_id: "p3", quantity: 2, unit_price: 18.99 }
    ]
  },
  {
    _id: "o11", customer_id: "c8", order_date: ISODate("2026-08-18T15:40:00Z"), status: "Completed",
    items: [
      { product_id: "p1", quantity: 3, unit_price: 79.99 },
      { product_id: "p4", quantity: 2, unit_price: 59.99 }
    ]
  },
  {
    _id: "o12", customer_id: "c9", order_date: ISODate("2026-08-25T09:00:00Z"), status: "Pending",
    items: [
      { product_id: "p4", quantity: 1, unit_price: 64.99 },
      { product_id: "p5", quantity: 2, unit_price: 32.99 }
    ]
  },
  {
    _id: "o13", customer_id: "c10", order_date: ISODate("2026-09-19T12:00:00Z"), status: "Completed",
    items: [
      { product_id: "p6", quantity: 2, unit_price: 24.99 },
      { product_id: "p7", quantity: 1, unit_price: 14.99 }
    ]
  },
  {
    _id: "o14", customer_id: "c2", order_date: ISODate("2026-09-26T14:00:00Z"), status: "Cancelled",
    items: [
      { product_id: "p1", quantity: 50, unit_price: 79.99 },
      { product_id: "p2", quantity: 50, unit_price: 49.99 }
    ]
  },
  {
    _id: "o15", customer_id: "c3", order_date: ISODate("2026-10-29T11:20:00Z"), status: "Cancelled",
    items: [{ product_id: "p3", quantity: 50, unit_price: 19.99 }]
  },
  {
    _id: "o16", customer_id: "c4", order_date: ISODate("2026-11-11T08:30:00Z"), status: "Completed",
    items: [
      { product_id: "p8", quantity: 2, unit_price: 27.99 },
      { product_id: "p9", quantity: 1, unit_price: 18.99 }
    ]
  },
  {
    _id: "o17", customer_id: "c5", order_date: ISODate("2026-11-24T16:45:00Z"), status: "Completed",
    items: [
      { product_id: "p10", quantity: 1, unit_price: 22.99 },
      { product_id: "p11", quantity: 2, unit_price: 84.99 }
    ]
  },
  {
    _id: "o18", customer_id: "c6", order_date: ISODate("2026-12-03T10:15:00Z"), status: "Completed",
    items: [
      { product_id: "p12", quantity: 2, unit_price: 20.99 },
      { product_id: "p4", quantity: 1, unit_price: 64.99 }
    ]
  },
  {
    _id: "o19", customer_id: "c7", order_date: ISODate("2026-12-15T13:30:00Z"), status: "Completed",
    items: [
      { product_id: "p5", quantity: 1, unit_price: 34.99 },
      { product_id: "p6", quantity: 1, unit_price: 22.99 }
    ]
  },
  {
    _id: "o20", customer_id: "c8", order_date: ISODate("2026-12-23T18:00:00Z"), status: "Cancelled",
    items: [{ product_id: "p1", quantity: 100, unit_price: 79.99 }]
  }
]);

// Show that an unknown category is rejected without inserting a product.
try {
  insertProduct({ _id: "ptest", name: "Test Product", category_id: "cat99", price: 1, stock: 1 });
} catch (e) {
  print(e.message);
}

print("categories: " + db.categories.countDocuments());
print("products: " + db.products.countDocuments());
print("customers: " + db.customers.countDocuments());
print("orders: " + db.orders.countDocuments());
