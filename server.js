

const express = require("express");
const cors = require("cors");
const knex = require("knex");

const app = express();
app.use(cors());
app.use(express.json());

const db = knex({
  client: "pg",
  connection: {
    host: "db-cs196.cri2ageo4j6r.us-east-1.rds.amazonaws.com",
    user: "postgres",
    password: "Gwapojosef#1",
    database: "GravaDB",
    ssl: { rejectUnauthorized: false },
  },
  debug: true,
});

// Route: Add an expense
app.post("/expenses", async (req, res) => {
  const { amount, category, description } = req.body;

  if (!amount || !category) {
    return res.status(400).json({ error: "Invalid input" });
  }

  try {
    const newExpense = await db("expenses")
      .insert({
        amount,
        category,
        description,
        date: new Date().toISOString().split("T")[0],
      })
      .returning("*");

    res.json(newExpense[0]);
  } catch (error) {
    console.error("Error inserting expense:", error);
    res.status(500).json({ error: "Failed to add expense" });
  }
});

// Route: Get all expenses
app.get("/expenses", async (req, res) => {
  try {
    const expenses = await db.select("*").from("expenses");
    res.json(expenses);
  } catch (error) {
    console.error("Error fetching expenses:", error);
    res.status(500).json({ error: "Failed to fetch expenses" });
  }
});
app.put("/expenses/:id", async (req, res) => {
  const { amount, category, description } = req.body;
  const { id } = req.params;

  // Convert id to an integer
  const expenseId = parseInt(id, 10);

  if (!amount || !category) {
    return res.status(400).json({ error: "Invalid input" });
  }

  try {
    const updatedExpense = await db("expenses")
      .where({ id: expenseId }) // Use expenseId instead of id
      .update({ amount, category, description })
      .returning("*");

    if (updatedExpense.length > 0) {
      res.json(updatedExpense[0]);
    } else {
      res.status(404).json({ error: "Expense not found" });
    }
  } catch (error) {
    console.error("Error updating expense:", error);
    res.status(500).json({ error: "Failed to update expense" });
  }
});
app.delete("/expenses/:id", async (req, res) => {
  const { id } = req.params; // Get the ID from the request parameters
  const expenseId = parseInt(id, 10); // Convert ID to integer
  console.log(`DELETE request for expense ID: ${expenseId}`); // Log the incoming ID

  try {
      const deletedCount = await db("expenses").where({ id: expenseId }).del(); // Attempt to delete

      if (deletedCount > 0) {
          res.status(200).json({ message: "Expense deleted successfully" });
      } else {
          res.status(404).json({ error: "Expense not found" });
      }
  } catch (error) {
      console.error("Error deleting expense:", error);
      res.status(500).json({ error: "Failed to delete expense" });
  }
});

// Start the server
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
