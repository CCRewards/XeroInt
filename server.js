const express = require('express');
const bodyParser = require("body-parser");
const cors = require('cors');


const connectDB = require('./utils/db');
 const loginRoute = require("./routes/login");
 const exportRoute = require("./routes/export");
const importRoute = require("./routes/import");
const deleteRoute = require("./routes/delete");

const app = express();
//app.use(cors());
app.use(cors({
  origin: 'https://xeroternarytech.netlify.app', 
}));
const PORT = process.env.PORT || 3000;
app.use(express.json());

 app.use(bodyParser.json());
 app.use(bodyParser.urlencoded({extended: true}));


//app.use('/api/Integrate', integrateRt);
app.use('/api/login' , loginRoute);
app.use('/api/export' , exportRoute);
app.use('/api/import' , importRoute);
  app.use('/api/delete' , deleteRoute);

// Connect DB and start server
connectDB().then(() => {
  app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server is running on port ${PORT}`);
});
});