const express = require('express');
const mongoose = require('mongoose');
const app = express();
const cors = require('cors');
const dotenv = require('dotenv');

app.use(cors());
app.use(express.json());
dotenv.config();

mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log('База данных реакций подключена');
    })
    .catch(err => {
        console.log('Ошибка подключения к MongoDB:', err);
    });

const LacikinoSchema = new mongoose.Schema({
  idconos: {
    type: String,  // ✅ Обязательно String!
    required: true,
    index: true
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

// Составной уникальный индекс - один пользователь = одна реакция на видео
LacikinoSchema.index({ idconos: 1, deviceId: 1 }, { unique: true });

const Lacikino = mongoose.model('Kinolacis', LacikinoSchema);

// GET - получить статистику
app.get('/lice/:idconos', async (req, res) => {
  try {
    const { idconos } = req.params;
    const { deviceId } = req.query;

    console.log('=== GET ЗАПРОС ===');
    console.log('idconos:', idconos);
    console.log('deviceId:', deviceId);

    // ✅ Приводим idconos к строке для надёжности
    const idconosStr = String(idconos);

    const likes = await Lacikino.countDocuments({ idconos: idconosStr, type: 'like' });
    const dislikes = await Lacikino.countDocuments({ idconos: idconosStr, type: 'dislike' });

    let userReaction = null;
    if (deviceId) {
      const userReactionDoc = await Lacikino.findOne({ 
        idconos: idconosStr, 
        deviceId: String(deviceId) 
      });
      userReaction = userReactionDoc ? userReactionDoc.type : null;
      console.log('Найденная реакция пользователя:', userReactionDoc);
    }

    console.log('Результат:', { likes, dislikes, userReaction });
    console.log('==================\n');

    res.json({
      likes,
      dislikes,
      userReaction,
      isNegative: dislikes >= 20
    });

  } catch (err) {
    console.error('Ошибка GET:', err);
    res.status(500).json({ error: err.message });
  }
});

// POST - добавить/изменить/удалить реакцию
app.post('/lice', async (req, res) => {
  try {
    const { idconos, deviceId, type } = req.body;

    console.log('=== POST ЗАПРОС ===');
    console.log('Получено:', { idconos, deviceId, type });

    if (!idconos || !deviceId || !type) {
      console.log('❌ Отсутствуют обязательные поля');
      return res.status(400).json({ error: 'Missing fields' });
    }

    // ✅ Приводим к строкам
    const idconosStr = String(idconos);
    const deviceIdStr = String(deviceId);

    // Ищем существующую реакцию
    const existing = await Lacikino.findOne({ 
      idconos: idconosStr, 
      deviceId: deviceIdStr 
    });

    console.log('Существующая реакция:', existing);
    
    // Если реакции нет - создаём
    if (!existing) {
      const newReaction = await Lacikino.create({ 
        idconos: idconosStr, 
        deviceId: deviceIdStr, 
        type 
      });
      console.log('✅ Создана новая реакция:', newReaction);
      console.log('==================\n');
      return res.json({ status: 'created', type });
    }

    // Если нажали на ту же кнопку - удаляем
    if (existing.type === type) {
      await Lacikino.deleteOne({ _id: existing._id });
      console.log('🗑️ Реакция удалена');
      console.log('==================\n');
      return res.json({ status: 'removed' });
    }

    // Если нажали на другую кнопку - меняем
    existing.type = type;
    await existing.save();
    console.log('🔄 Реакция обновлена на:', type);
    console.log('==================\n');

    res.json({ status: 'updated', type });

  } catch (err) {
    console.error('❌ Ошибка POST:', err);
    res.status(500).json({ error: err.message });
  }
});



module.exports = app;