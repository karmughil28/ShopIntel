import mongoose from "mongoose";
import dotenv from "dotenv";

import Customer from "../models/Customer.js";
import Transaction from "../models/Transaction.js";
import Product from "../models/Product.js";

dotenv.config();

const seedCustomerTransactions = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected");

    // Identify only previously created sample customers
    const sampleCustomerEmails = Array.from(
      { length: 10 },
      (_, i) => `shopintel.customer${i + 1}@example.com`
    );

    const existingSampleCustomers = await Customer.find({
      email: { $in: sampleCustomerEmails },
    }).select("_id");

    const existingCustomerIds = existingSampleCustomers.map(
      (customer) => customer._id
    );

    // Delete transactions belonging only to sample customers
    if (existingCustomerIds.length > 0) {
      await Transaction.deleteMany({
        customer: { $in: existingCustomerIds },
      });
    }

    // Delete previous sample customers
    await Customer.deleteMany({
      email: { $in: sampleCustomerEmails },
    });

    // Create sample customers
    const customers = await Customer.insertMany(
      Array.from({ length: 10 }, (_, i) => ({
        name: `Sample Customer ${i + 1}`,
        email: `shopintel.customer${i + 1}@example.com`,
        phone: `90000000${String(i + 1).padStart(2, "0")}`,
        location: i < 5 ? "Coimbatore" : "Chennai",
      }))
    );

    // Get existing products from database
    const products = await Product.find()
      .sort({ createdAt: 1 })
      .limit(5);

    if (products.length < 3) {
      throw new Error(
        "Please add at least 3 products before running the seed script."
      );
    }

    const transactions = [];

    // Repeated product baskets for association mining
    const basketPatterns = [
      [0, 1],
      [0, 1, 2],
      [0, 2],
      [1, 2],
      [0, 1],
      [0, 1, 2],
      [0, 2],
      [0, 1],
    ];

    // Create purchase history for each customer
    customers.forEach((customer, customerIndex) => {
      const purchaseCount = customerIndex + 1;

      for (let i = 0; i < purchaseCount; i++) {
        const patternIndex = (customerIndex + i) % basketPatterns.length;

        const selectedProductIndexes = basketPatterns[patternIndex];

        const transactionProducts = selectedProductIndexes.map(
          (productIndex, itemIndex) => {
            const product = products[productIndex];

            const quantity = ((customerIndex + i + itemIndex) % 3) + 1;
            const unitPrice = Number(product.price || 100);

            return {
              product: product._id,
              quantity,
              unitPrice,
            };
          }
        );

        const totalAmount = transactionProducts.reduce(
          (total, item) => total + item.quantity * item.unitPrice,
          0
        );

        const purchaseDate = new Date();

        purchaseDate.setDate(
          purchaseDate.getDate() - (customerIndex * 5 + i * 10)
        );

        transactions.push({
          customer: customer._id,
          products: transactionProducts,
          totalAmount,
          location: customer.location,
          purchaseDate,
          paymentMethod: ["Cash", "UPI", "Card", "Online"][i % 4],
        });
      }
    });

    await Transaction.insertMany(transactions);

    console.log(`${customers.length} sample customers created`);
    console.log(`${transactions.length} sample transactions created`);
    console.log("Repeated product baskets created successfully");

    process.exit(0);
  } catch (error) {
    console.error("Seed error:", error.message);
    process.exit(1);
  }
};

seedCustomerTransactions();