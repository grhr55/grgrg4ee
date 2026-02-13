'use cache';
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Подключение к MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('База данных комментариев успешно подключена');

    // Keep-alive ping каждые 5 минут
    setInterval(async () => {
      try {
        await mongoose.connection.db.admin().ping();
        console.log("MongoDB keep-alive ping успешен");
      } catch (err) {
        console.error("Ошибка keep-alive ping:", err.message);
      }
    }, 5 * 60 * 1000);
  })
  .catch(err => {
    console.log('Ошибка подключения к MongoDB:', err);
  });





// Схема комментариев
const ComentSchema = new mongoose.Schema({
  coment: { type: String, required: false },
  zagolcoment: { type: String, required: false },
  otit1ul: { type: String, required: false },

  newsId: {
  type: mongoose.Schema.Types.ObjectId,
  ref: 'News',
  required: true
}


}, { timestamps: true });

// Модель
const Coment = mongoose.model('Coment', ComentSchema);



// Роут для создания комментария
app.post('/coments', async (req, res) => {
  try {
    const { coment , newsId , zagolcoment , otit1ul  } = req.body;

    

    if (!coment || !coment.trim()) {
      return res.status(400).json({ message: "Coment is required" });
    }
   

    const newComent = new Coment({ coment , newsId , zagolcoment ,otit1ul });
    const savedComent = await newComent.save();

    return res.status(201).json({ message: "Coment saved", data: savedComent });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
});



app.get('/coments/:newsId', async (req, res) => {
  try {
    const { newsId } = req.params;

    // Найдём все комментарии по newsId
    const coments = await Coment.find({ newsId }).sort({ createdAt: -1 });

    res.json(coments);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});




module.exports = app;


