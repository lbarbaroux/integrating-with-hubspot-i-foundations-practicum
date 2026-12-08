require('dotenv').config();
const express = require('express');
const axios = require('axios');
const app = express();

app.set('view engine', 'pug');
app.use(express.static(__dirname + '/public'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// * Please DO NOT INCLUDE the private app access token in your repo. Don't do this practicum in your normal account.
const PRIVATE_APP_ACCESS = process.env.PRIVATE_APP_ACCESS;
const CUSTOM_OBJECT_ID = '2-257152942';

// page d'accueil, liste des livres
app.get('/', async (req, res) => {
    const livres = `https://api.hubapi.com/crm/v3/objects/${CUSTOM_OBJECT_ID}?properties=name,author,genre&limit=100`;
    const headers = {
        Authorization: `Bearer ${PRIVATE_APP_ACCESS}`,
        'Content-Type': 'application/json'
    }
    try {
        const resp = await axios.get(livres, { headers });
        const data = resp.data.results;
        res.render('homepage', { title: 'Livres | HubSpot APIs', data });
    } catch (error) {
        console.error(error);
        res.status(500).send('Erreur API');
    }
});

// formulaire
app.get('/book/add', async (req, res) => {
    if (!req.query.id) {
        return res.render('create-update-book', { title: 'Add a book' });
    }
    const headers = {
        Authorization: `Bearer ${PRIVATE_APP_ACCESS}`,
        'Content-Type': 'application/json'
    };
    try {
        const resp = await axios.get(`https://api.hubapi.com/crm/v3/objects/${CUSTOM_OBJECT_ID}/${req.query.id}?properties=name,author,genre`, { headers });
        res.render('create-update-book', { title: 'Update a book', id: req.query.id, livre: resp.data.properties });
    } catch (err) {
        console.error(err);
        res.status(500).send('Erreur API');
    }
});

// creation d'un livre puis retour a l'accueil
app.post('/book/create', async (req, res) => {
    const nouveau = {
        properties: {
            "name": req.body.name,
            "author": req.body.author,
            "genre": req.body.genre
        }
    }

    const creerLivre = `https://api.hubapi.com/crm/v3/objects/${CUSTOM_OBJECT_ID}`;
    const headers = {
        Authorization: `Bearer ${PRIVATE_APP_ACCESS}`,
        'Content-Type': 'application/json'
    };

    try {
        await axios.post(creerLivre, nouveau, { headers });
        res.redirect('/');
    } catch (err) {
        console.error(err);
        res.status(500).send('Erreur API');
    }
});

app.post('/book/update', async (req, res) => {
    const modifie = {
        properties: {
            "name": req.body.name,
            "author": req.body.author,
            "genre": req.body.genre
        }
    }
    const headers = {
        Authorization: `Bearer ${PRIVATE_APP_ACCESS}`,
        'Content-Type': 'application/json'
    };
    try {
        await axios.patch(`https://api.hubapi.com/crm/v3/objects/${CUSTOM_OBJECT_ID}/${req.body.id}`, modifie, { headers });
        res.redirect('/');
    } catch (err) {
        console.error(err);
        res.status(500).send('Erreur API');
    }
});

// * Localhost
app.listen(3000, () => console.log('Listening on http://localhost:3000'));