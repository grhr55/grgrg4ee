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

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));


mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log('Базаданых Кино успешно подключено');

        
        setInterval(async () => {
          try {
            await Kinos.findOne();
            console.log("MongoDB keep-alive ping успешен");
          } catch (err) {
            console.error("Ошибка keep-alive ping:", err.message);
          }
        }, 5 * 60 * 1000); 
    })
    .catch(err => {
        console.log('Ошибка подключения к MongoDB:', err);
    });
    
    
const KinoSchema = new mongoose.Schema({   
  // таблица добовления фильма и описания
    name: { type: String, required: true }, 
    img: { type: String },
    kateor: { type: String, required: true },
    imgvid: { type: String,},
    video: { type: String, required: true },
    video480: { type: String, required: false },
    video720: { type: String, required: false },
    video1080: { type: String, required: false },
    quotes: { type: String, required: true },
    year: { type: String, required: true },
    country:  [String],
    slogan: { type: String, required: true },
    director: { type: String, required: true },
    scenario: [String],
    Producer: [String],
    Operator: { type: String, required: true },
    Composer: { type: String, required: true },
    Artist: [String],
    Editing: { type: String, required: true },
    Genre: { type: String, required: true },
    Worldwide_gross: { type: String, required: true },
    Age: { type: String, required: true },
    Time: { type: String, required: true },
    // таблица добовления фильма и описания

    //таблица  актёров и наград
    masactor:[
      
      {
      imgacter:String,
      nameacter:String,
      biopic:[String],
      actorost:String,
      datarodactor:String,
      Actorgeo:String,
      
      faisbokactor:String,
      instagramactor:String,
      twitteractor:String,

      nagradimg:String,
      actorkybocname:String,
      actornamenagrad:String,
      nagradyear:String
   }],

    imgnarad:[
        {
            imgramat:String,
            kybocname: String,
            namenagrad: String,
            year: String

        }
    ],
   
    
   

  
},{ timestamps: true });





const Kinos = mongoose.model('Kino', KinoSchema);

const UPLOAD_DIR = path.join(__dirname, 'uploads');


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




const upload = multer({ storage });




app.get('/kinge', async (req, res) => {
  try {
    const products = await Kinos.find().sort({ createdAt: -1 });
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


app.get('/kinge/:name', async (req, res) => {
  try {
    const slugFromUrl = normalize(req.params.name);

    const allNews = await Kinos.find().lean();

    const product = allNews.find(
      item => normalize(item.name) === slugFromUrl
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

app.post('/kin', upload.fields([
  { name: 'img', maxCount: 1 },
  { name: 'imgvid', maxCount: 1 },
  { name: 'video', maxCount: 1 },
  { name: 'video480', maxCount: 1 },
  { name: 'video720', maxCount: 1 },
  { name: 'video1080', maxCount: 1 },
  { name: 'imgnarad', maxCount: 20 },
  { name: 'masactor', maxCount: 20 },
  { name: 'nagradimg', maxCount: 20 },

]), async (req, res) => {
  try {
    const { name, kateor, quotes, year, slogan, director, Operator, Composer, Editing, Genre, Worldwide_gross, Age, Time } = req.body;
      console.log('FILES:', req.files);
  console.log('BODY:', req.body);

    // JSON поля
    const parsedCountry = typeof req.body.country === 'string' ? JSON.parse(req.body.country) : req.body.country;
    const parsedScenario = typeof req.body.scenario === 'string' ? JSON.parse(req.body.scenario) : req.body.scenario;
    const parsedProducer = typeof req.body.Producer === 'string' ? JSON.parse(req.body.Producer) : req.body.Producer;
    const parsedArtist = typeof req.body.Artist === 'string' ? JSON.parse(req.body.Artist) : req.body.Artist;
  

    // Пути к файлам
    const imgPath = req.files.img?.[0] ? '/uploads/' + req.files.img[0].filename : null;
    const imgvidPath = req.files.imgvid?.[0] ? '/uploads/' + req.files.imgvid[0].filename : null;
    const videoPath = req.files.video?.[0] ? '/uploads/' + req.files.video[0].filename : null;
    const video480Path = req.files.video480?.[0] ? '/uploads/' + req.files.video480[0].filename : null;
    const video720Path = req.files.video720?.[0] ? '/uploads/' + req.files.video720[0].filename : null;
    const video1080Path = req.files.video1080?.[0] ? '/uploads/' + req.files.video1080[0].filename : null;


    

  


    const parsedImgnaradMeta = Array.isArray(req.body.imgnarad_meta) ? req.body.imgnarad_meta.map(m => JSON.parse(m)) : req.body.imgnarad_meta ? [JSON.parse(req.body.imgnarad_meta)] : [];

    const parsedNewacterMeta = Array.isArray(req.body.masactor_meta) ? req.body.masactor_meta.map(m => JSON.parse(m)) : req.body.masactor_meta ? [JSON.parse(req.body.masactor_meta)] : [];

  

    console.log('Работа парсера:', parsedNewacterMeta);
    console.log(req.files);
    console.log(req.files?.masactor);
   console.log(req.files?.nagradactor);




const parsedActers = parsedNewacterMeta.map((meta, index) => ({
  imgacter: req.files.masactor?.[index] ? '/uploads/' + req.files.masactor[index].filename : '',
  nameacter: meta.nameacter,
  biopic: meta.biopic,
  actorost: meta.actorost,
  datarodactor: meta.datarodactor,
  Actorgeo: meta.Actorgeo,
  nagradimg: req.files.nagradimg?.[index] ? '/uploads/' + req.files.nagradimg[index].filename : '',
  actorkybocname:meta.actorkybocname,
  actornamenagrad:meta.actornamenagrad,
  nagradyear:meta.nagradyear,
  faisbokactor:meta.faisbokactor,
  instagramactor:meta.instagramactor,
  twitteractor:meta.twitteractor,

}));

const parsedImgnarad = parsedImgnaradMeta.map((meta, index) => ({
  imgramat: req.files.imgnarad?.[index] ? '/uploads/' + req.files.imgnarad[index].filename : '',
  kybocname: meta.kybocname,
  namenagrad: meta.namenagrad,
  year: meta.year
}));



    const product = new Kinos({
      img: imgPath,
      imgvid: imgvidPath,
      name,
      kateor,
      video: videoPath,
      video480: video480Path,
      video720: video720Path,
      video1080: video1080Path,
      quotes,
      year,
      slogan,
      director,
      Operator,
      Composer,
      Editing,
      Genre,
      Worldwide_gross,
      Age,
      Time,
      country: parsedCountry,
      scenario: parsedScenario,
      Producer: parsedProducer,
      Artist: parsedArtist,
      masactor:parsedActers,
      imgnarad: parsedImgnarad,
      
    });
    console.log('Ошибка:', product);
    

    const saved = await product.save();
    res.status(201).json({ id: saved._id, ...saved.toObject() });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});


app.delete('/kin/:id', async (req, res) => {
  try {
    const deleted = await Kinos.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Не найено' });
    res.json(deleted);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


app.put('/kin/:id', async (req, res) => {
  try {
    const updated = await Kinos.findByIdAndUpdate(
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




app.get('/actors/:nameacter', async (req, res) => {
  try {
   const nameacter = req.params.nameacter;

   const product = await Kinos.findOne({'masactor.nameacter': nameacter });
   if (!product) return res.status(404).json({ error: 'Актер не найден' });
   const actor = product.masactor.find(a => a.nameacter === nameacter);
   res.json(actor);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});




     const normaliz = (str) =>
     str
    .toLowerCase()
    .trim()
    .replace(/[,\s]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  app.get('/actor/:nameacter', async (req, res) => {
  try {
    const slugFromUrl = normaliz(req.params.masactor.nameacter);

    const allNews = await News.find().lean();

    const product = allNews.find(
      item => normalize(item.masactor.nameacter) === slugFromUrl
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




app.get('/actors', async (req, res) => {
  try {
    const products = await Kinos.find().sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});



module.exports = app;
