db = db.getSiblingDB("online_store");
db.dropDatabase();

db.createCollection("orders", {
  validator: {
    $jsonSchema: {
      required: ["customer_id", "order_date", "status", "items"],
      properties: {
        customer_id: { bsonType: "string" },
        order_date: { bsonType: "date" },
        status: { enum: ["Pending", "Completed", "Cancelled"] },
        items: {
          bsonType: "array",
          minItems: 1,
          items: {
            bsonType: "object",
            required: ["product_id", "quantity", "unit_price"],
            properties: {
              quantity: { bsonType: "number", minimum: 1 },
              unit_price: { bsonType: "number", minimum: 0 }
            }
          }
        }
      }
    }
  }
});

db.customers.createIndex({ email: 1 }, { unique: true });
db.products.createIndex({ category_id: 1, price: 1 });
db.orders.createIndex({ customer_id: 1, order_date: -1 });