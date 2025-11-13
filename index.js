

const express = require("express");
const cors = require("cors");
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
require("dotenv").config();

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// MongoDB connection
const uri = process.env.DB_URI;
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    await client.connect();
    console.log("✅ MongoDB connected successfully");

    const database = client.db("assainment");
    const jobsCollection = database.collection("ass-10");
    const acceptedCollection = database.collection("acceptedJobs");



    // Get all jobs
    app.get("/jobs", async (req, res) => {
      try {
        const result = await jobsCollection.find().toArray();
        res.status(200).json(result);
      } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to fetch jobs" });
      }
    });

    // Get job by ID
    app.get("/jobs/:id", async (req, res) => {
      try {
        const id = req.params.id;
        const job = await jobsCollection.findOne({ _id: new ObjectId(id) });
        if (!job) return res.status(404).json({ message: "Job not found" });
        res.json(job);
      } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to fetch job" });
      }
    });

    // Add new job
    app.post("/jobs", async (req, res) => {
      try {
        const job = req.body;
        job.postedDate = new Date();
        const result = await jobsCollection.insertOne(job);
        res.status(201).json({ message: "Job added successfully",
           insertedId: result.insertedId });
      } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to add job" });
      }
    });

    // Update job
    app.patch("/jobs/:id", async (req, res) => {
      try {
        const id = req.params.id;
        const updated = req.body;
        const result = await jobsCollection.updateOne(
          { _id: new ObjectId(id) },
          { $set: updated }
        );
        if (result.matchedCount === 0)
          return res.status(404).json({ message: "Job not found" });
        res.json({ message: "Job updated successfully" });
      } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to update job" });
      }
    });

    // Delete job
    app.delete("/jobs/:id", async (req, res) => {
      try {
        const id = req.params.id;
        const result = await jobsCollection.deleteOne({ _id: new ObjectId(id) });
        if (result.deletedCount === 0)
          return res.status(404).json({ message: "Job not found" });
        res.json({ message: "Job deleted successfully" });
      } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to delete job" });
      }
    });



    // Accept a job
    app.post("/accepted", async (req, res) => {
      try {
        const job = req.body;
        const result = await acceptedCollection.insertOne(job);
        res.status(201).json({ message: "Job accepted", insertedId: result.insertedId });
      } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to accept job" });
      }
    });

    // Get accepted jobs by buyer email
    app.get("/accepted/:buyer_email", async (req, res) => {
      try {
        const email = req.params.buyer_email;
        const jobs = await acceptedCollection.find({ buyer_email: email }).toArray();
        res.json(jobs);
      } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to fetch accepted jobs" });
      }
    });

    // Delete accepted job
    app.delete("/accepted/:id", async (req, res) => {
      try {
        const id = req.params.id;
        const result = await acceptedCollection.deleteOne({ _id: new ObjectId(id) });
        if (result.deletedCount === 0)
          return res.status(404).json({ message: "Accepted job not found" });
        res.json({ message: "Accepted job deleted successfully" });
      } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to delete accepted job" });
      }
    });

    // Start server
    app.listen(port, () => console.log(`✅ Server running on port ${port}`));

  } catch (err) {
    console.error("❌ MongoDB connection error:", err);
  }
}

run();

