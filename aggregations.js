db = db.getSiblingDB("online_store");

// 1. Order summary: customer details, order contents, and purchase-time total.
print("\n1. Order summary");
printjson(db.orders.aggregate([
  {
    $lookup: {
      from: "customers",
      localField: "customer_id",
      foreignField: "_id",
      as: "customer"
    }
  },
  { $unwind: "$customer" },
  {
    $project: {
      _id: 1,
      customer_name: "$customer.name",
      customer_email: "$customer.email",
      order_date: 1,
      items: 1,
      order_total: {
        $sum: {
          $map: {
            input: "$items",
            as: "i",
            in: { $multiply: ["$$i.quantity", "$$i.unit_price"] }
          }
        }
      }
    }
  },
  { $sort: { order_date: 1, _id: 1 } }
]).toArray());

// 2. Customer spending: include Pending orders, but exclude Cancelled orders.
print("\n2. Customer spending (excluding cancelled orders)");
printjson(db.orders.aggregate([
  { $match: { status: { $ne: "Cancelled" } } },
  {
    $project: {
      customer_id: 1,
      order_total: {
        $sum: {
          $map: {
            input: "$items",
            as: "i",
            in: { $multiply: ["$$i.quantity", "$$i.unit_price"] }
          }
        }
      }
    }
  },
  {
    $group: {
      _id: "$customer_id",
      total_spent: { $sum: "$order_total" },
      order_count: { $sum: 1 }
    }
  },
  {
    $lookup: {
      from: "customers",
      localField: "_id",
      foreignField: "_id",
      as: "customer"
    }
  },
  { $unwind: "$customer" },
  {
    $project: {
      _id: 0,
      customer_id: "$_id",
      customer_name: "$customer.name",
      customer_email: "$customer.email",
      total_spent: 1,
      order_count: 1
    }
  },
  { $sort: { total_spent: -1, customer_id: 1 } }
]).toArray());


// 3. Sales per category: units sold and revenue, excluding Cancelled orders.
print("\n3. Sales per category (excluding cancelled orders)");
printjson(db.orders.aggregate([
  { $match: { status: { $ne: "Cancelled" } } },
  { $unwind: "$items" },
  {
    $lookup: {
      from: "products",
      localField: "items.product_id",
      foreignField: "_id",
      as: "product"
    }
  },
  { $unwind: "$product" },
  {
    $lookup: {
      from: "categories",
      localField: "product.category_id",
      foreignField: "_id",
      as: "category"
    }
  },
  { $unwind: "$category" },
  {
    $group: {
      _id: "$category._id",
      category_name: { $first: "$category.name" },
      items_sold: { $sum: "$items.quantity" },
      total_sales: { $sum: { $multiply: ["$items.quantity", "$items.unit_price"] } }
    }
  },
  {
    $project: {
      _id: 0,
      category_id: "$_id",
      category_name: 1,
      items_sold: 1,
      total_sales: { $round: ["$total_sales", 2] }
    }
  },
  { $sort: { total_sales: -1, category_id: 1 } }
]).toArray());

// 4. Top-selling products: ranked by units sold, excluding Cancelled orders.
print("\n4. Top-selling products (excluding cancelled orders)");
printjson(db.orders.aggregate([
  { $match: { status: { $ne: "Cancelled" } } },
  { $unwind: "$items" },
  {
    $group: {
      _id: "$items.product_id",
      total_quantity: { $sum: "$items.quantity" }
    }
  },
  { $sort: { total_quantity: -1, _id: 1 } },
  {
    $lookup: {
      from: "products",
      localField: "_id",
      foreignField: "_id",
      as: "product"
    }
  },
  { $unwind: "$product" },
  {
    $project: {
      _id: 0,
      product_id: "$_id",
      product_name: "$product.name",
      total_quantity: 1
    }
  }
]).toArray());
