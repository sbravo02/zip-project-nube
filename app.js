
const express = require('express');
const { MongoClient } = require('mongodb');
const app = express();
const PORT = process.env.PORT || 3000;

// MongoDB connection URI from environment or default to localhost
const uri = process.env.MONGO_URI || 'mongodb://localhost:27017';
const client = new MongoClient(uri);

// Express settings
app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));

// Home page with search form
app.get('/', (req, res) => {
  res.render('home');
});

// Process input from form
app.post('/process', async (req, res) => {
  const input = req.body.input.trim();
  await client.connect();
  const db = client.db('zipdata');
  const collection = db.collection('places');

  let result;

  if (/^\d/.test(input)) {
    // Input starts with a number → treat as ZIP
    result = await collection.findOne({ zips: input });
    console.log('User searched for ZIP:', input);
  } else {
    // Input is a place
    result = await collection.findOne({ place: input });
    console.log('User searched for place:', input);
  }

  if (result) {
    console.log('Result:', result);
    res.render('process', { result });
  } else {
    res.render('process', { result: null });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
