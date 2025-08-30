require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
// const Stripe = require("stripe");

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.gom6gdt.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;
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
    const parcelsCollection = client.db("zap-shift").collection("parcels");

    // POST - create new parcel
    app.post("/parcels", async (req, res) => {
      try {
        const parcelData = req.body;
        if (!parcelData.title || !parcelData.senderName || !parcelData.receiverName) {
          return res.status(400).json({ error: "Missing required fields" });
        }
        const result = await parcelsCollection.insertOne(parcelData);
        res.status(201).send(result);
      } catch (err) {
        console.error(err);
        res.status(500).send({ error: "Internal server error" });
      }
    });

    // GET - all parcels (optional filter by email)
    app.get("/parcels", async (req, res) => {
      try {
        const { email } = req.query;
        let query = {};
        if (email) query = { createdByEmail: email };

        const parcels = await parcelsCollection
          .find(query)
          .sort({ creation_date: -1 })
          .toArray();

        res.status(200).send(parcels);
      } catch (err) {
        console.error(err);
        res.status(500).send({ error: "Internal server error" });
      }
    });

    // GET - parcel by ID
    app.get("/parcels/:id", async (req, res) => {
      try {
        const { id } = req.params;
        const parcel = await parcelsCollection.findOne({ _id: new ObjectId(id) });
        if (!parcel) return res.status(404).send({ error: "Parcel not found" });
        res.status(200).send(parcel);
      } catch (err) {
        console.error(err);
        res.status(500).send({ error: "Internal server error" });
      }
    });


// DELETE parcel by id
app.delete("/parcels/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const result = await parcelsCollection.deleteOne({ _id: new ObjectId(id) });
    res.send(result)
  } catch (err) {
    console.error("Error deleting parcel:", err);

  }
});
// strip
 
    // // Create Payment Intent for a parcel
    // app.post("/create-payment-intent", async (req, res) => {
    //   try {
    //     const { parcelId } = req.body;
    //     if (!parcelId) return res.status(400).send({ error: "parcelId required" });

    //     const parcel = await parcelsCollection.findOne({ _id: new ObjectId(parcelId) });
    //     if (!parcel) return res.status(404).send({ error: "Parcel not found" });
    //     if (parcel.paymentStatus === "Paid") {
    //       return res.status(400).send({ error: "Parcel already paid" });
    //     }

    //     // amount must be in the smallest currency unit (e.g., cents)
    //     // For demo we’ll treat totalCost as USD. Adjust currency/amount if needed.
    //     const amount = Math.round(Number(parcel.totalCost || 0) * 100);

    //     const paymentIntent = await stripe.paymentIntents.create({
    //       amount,
    //       currency: "usd",
    //       metadata: {
    //         parcelId: parcelId.toString(),
    //         email: parcel.createdByEmail || "",
    //         trackingId: parcel.trackingId || "",
    //       },
    //     });

    //     res.send({ clientSecret: paymentIntent.client_secret });
    //   } catch (e) {
    //     console.error("create-payment-intent error:", e);
    //     res.status(500).send({ error: "Failed to create payment intent" });
    //   }
    // });


    console.log("Connected to MongoDB!");
  } finally {
    // client.close() is not called here, server stays running
  }
}

run().catch(console.dir);

app.get("/", (req, res) => res.send("profast is running!"));
app.listen(port, () => console.log(`profast running on port ${port}`));
