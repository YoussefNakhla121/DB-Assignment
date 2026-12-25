db = db.getSiblingDB("online_store");
// WARNING! Every run deletes all data and indexes in online_store before setup.
db.dropDatabase();

db.createCollection("orders", {
  validator: {
    $jsonSchema: {
      required: ["customer_id", "order_date", "status", "items"],
      properties: {
        customer_id: { bsonType: "string", pattern: "\\S" },
        order_date: { bsonType: "date" },
        status: { enum: ["Pending", "Completed", "Cancelled"] },
        items: {
          bsonType: "array",
          minItems: 1,
          items: {
            bsonType: "object",
            required: ["product_id", "quantity", "unit_price"],
            properties: {
              product_id: { bsonType: "string", pattern: "\\S" },
              quantity: { bsonType: "number", minimum: 1, multipleOf: 1 },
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
