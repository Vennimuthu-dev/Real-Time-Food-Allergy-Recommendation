const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const bodyParser = require('body-parser');
const passport=require("passport");
const session=require("express-session");
dotenv.config();
require("./config/passport");
const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const healthProfileRoutes = require('./routes/healthProfile');
const scanRoutes = require('./routes/scan');
const alleryRoutes=require('./routes/allergy');
const conditionRoutes = require("./routes/condition");
const articlesRoutes =require("./routes/article");
const datasetRoutes = require('./routes/dataset');

const app = express();
app.use(cors());
app.use(express.json());
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));



app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/health-profile', healthProfileRoutes);
app.use('/api/scan', scanRoutes);
app.use("/api/allergies", alleryRoutes);
app.use("/api/conditions", conditionRoutes);
app.use("/api/articles", articlesRoutes);
app.use('/api/dataset', datasetRoutes);
app.use(session({
 secret:process.env.SESSION_SECRET,
 resave:false,
 saveUninitialized:true
}));

app.use(passport.initialize());
app.use(passport.session());
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    app.listen(process.env.PORT, () => {
      console.log(`Server running on http://localhost:${process.env.PORT}`);
    });
  })
  .catch((err) => console.error('MongoDB connection error:', err));
