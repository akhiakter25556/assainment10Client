const express = require("express");
const cors = require("cors");
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");

require("dotenv").config();

const app = express();
const port = process.env.PORT || 5000;


app.use(cors());
app.use(express.json());

// const uri = "mongodb+srv://addassain:i72LEUTfWaHhwUoM@cluster0.ou5mlb7.mongodb.net/?appName=Cluster0";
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



//     // Example: Express + MongoDB
// app.get('/jobs', async (req, res) => {
//   try {
//     const jobs = await Job.find(); // Job model correct কিনা দেখো
//     res.status(200).json(jobs);
//   } catch (err) {
//     console.error(err);          // এখানে error console এ আসবে
//     res.status(500).json({ message: 'Server Error' });
//   }
// });

    // ✅ Add Job Route
    app.post("/jobs", async (req, res) => {
      try {
        const { title, category, summary, postedBy, userEmail, buyer_image } = req.body;

        const job = {
          title,
          category,
          description: summary,  
          buyer_name: postedBy,
          buyer_email: userEmail,
          buyer_image,
          postedDate: new Date(),
        };

        const result = await jobsCollection.insertOne(job);
        res.send({ insertedId: result.insertedId });
      } catch (error) {
        console.error("Error adding job:", error);
        res.status(500).send({ message: "Failed to add job" });
      }
    });




    const acceptedCollection = database.collection("acceptedJobs");


    app.get("/jobs", async (req, res) => {
      const result = await jobsCollection.find().toArray();
      res.send(result);
    });







    //  Add Job
    app.post("/jobs", async (req, res) => {
      try {
        const job = req.body;
        const result = await jobsCollection.insertOne(job);
        res.send({ insertedId: result.insertedId });
      } catch (error) {
        console.error("Error adding job:", error);
        res.status(500).send({ message: "Failed to add job" });
      }
    });



    //  Get all jobs
    app.get("/jobs", async (req, res) => {
      const result = await jobsCollection.find().toArray();
      res.send(result);
    });

    //  Get job by ID
    app.get("/jobs/:id", async (req, res) => {
      const id = req.params.id;
      const result = await jobsCollection.findOne({ _id: new ObjectId(id) });
      res.send(result);
    });

    // Update Job
    app.patch("/jobs/:id", async (req, res) => {
      const id = req.params.id;
      const updated = req.body;
      const result = await jobsCollection.updateOne(
        { _id: new ObjectId(id) },
        { $set: updated }
      );
      res.send(result);
    });
//  সঠিকভাবে ও পরিপূর্ণভাবে লিখো
app.get("/acceptedJobs", async (req, res) => {
  const result = await acceptedCollection.find().toArray();
  res.send(result);
});

app.delete("/acceptedJobs/:id", async (req, res) => {
  const id = req.params.id;
  const result = await acceptedCollection.deleteOne({ _id: new ObjectId(id) });
  res.send(result);
});

    // ✅ Delete Job
    app.delete("/jobs/:id", async (req, res) => {
      const id = req.params.id;
      const result = await jobsCollection.deleteOne
      ({ _id: new ObjectId(id) });
      res.send(result);
    });

    // ✅ Accept Job
    app.post("/accepted", async (req, res) => {
      const job = req.body;
      const result = await 
      acceptedCollection.insertOne(job);
      res.send(result);
    });

    // ✅ Get Accepted Jobs by email
    app.get("/accepted/:buyer_email", async (req, res) => {
      const email = req.params.buyer_email;
      const result = await acceptedCollection.find({buyer_email: email }).toArray();
      res.send(result);
    });

    // ✅ Delete Accepted Job (final correct)
    app.delete("/accepted/:id", async (req, res) => {
      const id = req.params.id;
      try {
        const result = await acceptedCollection.deleteOne({ _id: new ObjectId(id) });
        if (result.deletedCount === 1) {
          res.send({ success: true, message: "Job deleted successfully" });
        } else {
          res.status(404).send({ success: false, message: "Job not found" });
        }
      } catch (error) {
        console.error("Delete error:", error);
        res.status(500).send({ success: false, message: "Failed to delete job" });
      }
    });

      app.listen(port, () => console.log(`✅ Server running on port ${port}`));
  } catch (err) {
    console.error("❌ Error:", err);
  }
}

run();


