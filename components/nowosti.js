'use cache';
const express =  require('express');
const mongoose = require('mongoose');
const app =      express()
const cors = require('cors');
const dotenv = require ('dotenv');
const multer   = require('multer');
const path     = require('path');
const fs       = require('fs');


app.use(cors());
app.use(express.json());
dotenv.config();

app.use('/news', express.static(path.join(__dirname, 'news')));


mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log('Базаданых Новости успешно подключено');

        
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
    
    
const NewsSchema = new mongoose.Schema({   
  // таблица добовления фильма и описания
    newsname: { type: String, required: true },
    namenews: { type: String, required: true },
    imgnews:{ type: String, required: true },
    opisnews:{ type: String, required: true },
    videonews:{ type: String, required: true },
    opisvideonews:{ type: String, required: true },
    setifoto:{ type: String, required:  false },
    textsetifoto: { type: String, required: false },
    img:{ type: String, required: true },
    masnewsimg: [String],


},{ timestamps: true });





const News = mongoose.model('News', NewsSchema);

const UPLOAD_DIR = path.join(__dirname, 'news');


if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}


const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOAD_DIR);
    

  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname); 
    const name = path.basename(file.originalname, ext); 
    const timestamp = Date.now(); 
    cb(null, `${name}-${timestamp}${ext}`); 
  }
});
console.log(UPLOAD_DIR,'Загрузка как происходит');




const news = multer({ storage });



app.get('/newosti', async (req, res) => {
  try {
    const products = await News.find().sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});



const normalize = (str) =>
  str
    .toLowerCase()
    .trim()
    .replace(/[,\s]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

app.get('/news/:namenews', async (req, res) => {
  try {
    const slugFromUrl = normalize(req.params.namenews);

    const allNews = await News.find().lean();

    const product = allNews.find(
      item => normalize(item.namenews) === slugFromUrl
    );

    if (!product) {
      return res.status(404).json({ error: 'Новость не найдена' });
    }

    res.json(product);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});






app.post('/news', news.fields([
  { name: 'imgnews', maxCount: 1 },
  { name: 'setifoto', maxCount: 1 },
  { name: 'img', maxCount: 1 },
  { name: 'masnewsimg', maxCount: 20 },

]), async (req, res) => {
  try {
    const {newsname, namenews, opisnews, opisvideonews, textsetifoto ,videonews } = req.body;
      console.log('FILES:', req.files);
  console.log('BODY:', req.body);

    // Пути к файлам
    const imgPath = req.files.imgnews?.[0] ? '/news/' + req.files.imgnews[0].filename : null;
    const imgvidPath = req.files.img?.[0] ? '/news/' + req.files.img[0].filename : null;
    const masnewsimgPaths = req.files.masnewsimg ? req.files.masnewsimg.map(f => '/news/' + f.filename): [];


    const product = new News({ 
      newsname,
      namenews,
      imgnews: imgPath,
      img: imgvidPath,
      opisnews,
      videonews,
      opisvideonews,
      textsetifoto,
      masnewsimg: masnewsimgPaths,
    });
    console.log('Ошибка:', product);
    

    const saved = await product.save();
    res.status(201).json({ id: saved._id, ...saved.toObject() });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});


app.delete('/news/:id', async (req, res) => {
  try {
    const deleted = await News.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Не найено' });
    res.json(deleted);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


app.put('/news/:id', async (req, res) => {
  try {
    const updated = await News.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!updated) return res.status(404).json({ error: 'Не найдено' });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});



module.exports = app;

