'use cache';
const express =  require('express');
const mongoose = require('mongoose');
const app =      express()
const cors = require('cors');
const dotenv = require ('dotenv');



app.use(cors());
app.use(express.json());
dotenv.config();


mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log('Базаданых Реакций  успешно подключено');

        
        setInterval(async () => {
          try {
            await News.findOne();
            console.log("MongoDB keep-alive ping успешен");
          } catch (err) {
            console.error("Ошибка keep-alive ping:", err.message);
          }
        }, 5 * 60 * 1000); 
    })
    .catch(err => {
        console.log('Ошибка подключения к MongoDB:', err);
    });



const ReactionsSchema = new mongoose.Schema({
  licesid: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'otvetcoment',
  },
  deviceId: {
    type: String,
    required: true,
    index: true
  },
  type: {
    type: String,
    enum: ['like', 'dislike'],
    required: true
  }
}, { timestamps: true });

// 🔥 защита от накрутки
ReactionsSchema.index({ licesid: 1, deviceId: 1 }, { unique: true });




const Reacti = mongoose.model('Reactions', ReactionsSchema);


app.get('/lice/:licesid', async (req, res) => {
  try {
    const { licesid } = req.params;

    const likes = await Reacti.countDocuments({ licesid, type: 'like' });
    const dislikes = await Reacti.countDocuments({ licesid, type: 'dislike' });

    res.json({
      likes,
      dislikes,
      isNegative: dislikes >= 20
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});



app.post('/lice', async (req, res) => {
  try {
    const { licesid, deviceId, type } = req.body;

    if (!licesid || !deviceId || !type) {
      return res.status(400).json({ error: 'Missing fields' });
    }

    const existing = await Reacti.findOne({ licesid, deviceId });

    // первая реакция
    if (!existing) {
      await Reacti.create({ licesid, deviceId, type });
      return res.json({ status: 'created', type });
    }

    // toggle (повторный клик)
    if (existing.type === type) {
      await Reacti.deleteOne({ _id: existing._id });
      return res.json({ status: 'removed' });
    }

    // смена like ↔ dislike
    existing.type = type;
    await existing.save();

    res.json({ status: 'updated', type });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});




module.exports = app;

