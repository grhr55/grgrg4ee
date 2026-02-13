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
    console.log('База данных ответ комент успешно подключена');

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
const OtvetcomentSchema = new mongoose.Schema({
  comentsotvet: String,
  otvetcomid: { type: mongoose.Schema.Types.ObjectId,
    ref: 'Coment',
    required: true ,
    
   },

  
    parentOtvetId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'otvetcoment',
    default: null
  }





}, { timestamps: true });

// Модель
const otvetcoment = mongoose.model('otvetcoment', OtvetcomentSchema);



// Роут для создания комментария
app.post('/ovetcoment', async (req, res) => {
  try {
    const { comentsotvet ,  otvetcomid ,parentOtvetId} = req.body;


    const newComent = new otvetcoment({ comentsotvet  , otvetcomid ,parentOtvetId  });
    const savedComent = await newComent.save();

    return res.status(201).json({ message: "Coment saved", data: savedComent });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
});





app.get('/otetcom/:otvetcomid', async (req, res) => {
  try {
    const { otvetcomid } = req.params;
    

    console.log('📥 Запрос ответов для комментария:', otvetcomid);

    // Находим все ответы, где otvetcomid совпадает
    const replies = await otvetcoment.find({ 
      otvetcomid: otvetcomid 
    }).sort({ createdAt: 1 }); // Сортировка по дате создания

    console.log(`✅ Найдено ответов: ${replies.length}`);

    return res.status(200).json(replies);
  } catch (error) {
    console.error('❌ Ошибка получения ответов:', error);
    return res.status(500).json({ message: "Ошибка сервера" });
  }
});




module.exports = app;

