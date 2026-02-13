'use cache';
const express = require('express');
const mongoose = require('mongoose');
const smtkino = require('./components/smtkino')
const nowosti = require('./components/nowosti')
const clientdata = require('./components/clientdata')
const otvetcoments = require ('./components/otvetcoments')
const reactions = require ('./components/liced')
const reactkino = require('./components/kinolacis')




const dotenv = require ('dotenv');




const app = express();
const port = 8000;



const cors = require('cors');
app.use(cors());
dotenv.config();

mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log('Главный маршрутизатор сервер успешно подключен');
    })
    .catch(err => {
        console.log('Ошибка подключения к MongoDB:', err);
    });


app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));



app.use('/kino', smtkino);
app.use('/newsi',nowosti)
app.use('/data',clientdata)
app.use('/otetcom',otvetcoments)
app.use('/reactions', reactions);
app.use('/lacikino', reactkino);





app.listen(port, () => {
    console.log(`Сервер работает на порту ${port}`);
});