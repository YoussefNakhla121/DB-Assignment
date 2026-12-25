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
