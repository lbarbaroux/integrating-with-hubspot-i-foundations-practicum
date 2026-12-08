require('dotenv').config();
const express = require('express');
const axios = require('axios');
const app = express();

app.set('view engine', 'pug');
app.use(express.static(__dirname + '/public'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());


const PORT = process.env.PORT || 3000;
const PRIVATE_APP_ACCESS = process.env.PRIVATE_APP_ACCESS;
const CUSTOM_OBJECT_ID = '2-257152942';
const HUBSPOT_HEADERS = {
    Authorization: `Bearer ${PRIVATE_APP_ACCESS}`,
    'Content-Type': 'application/json'
};

// Homepage, list of books
app.get('/', async (req, res) => {
    const livres = `https://api.hubapi.com/crm/v3/objects/${CUSTOM_OBJECT_ID}?properties=name,author,genre&limit=100`;
    try {
        const resp = await axios.get(livres, { headers: HUBSPOT_HEADERS });
        const data = resp.data.results;
        res.render('homepage', { title: 'Books | HubSpot APIs', data });
    } catch (error) {
        console.error(error);
        res.status(500).send('API Error');
    }
});

// Form to add or update a book
app.get('/book/form', async (req, res) => {
    if (!req.query.id) {
        return res.render('create-update-book', { title: 'Add a book' });
    }
    try {
        const resp = await axios.get(`https://api.hubapi.com/crm/v3/objects/${CUSTOM_OBJECT_ID}/${req.query.id}?properties=name,author,genre`, { headers: HUBSPOT_HEADERS });
        res.render('create-update-book', { title: 'Update a book', id: req.query.id, livre: resp.data.properties });
    } catch (err) {
        console.error(err);
        res.status(500).send('API Error');
    }
});

// Create a book and redirect to the homepage
app.post('/book/create', async (req, res) => {
    const payload = {
        properties: {
            "name": req.body.name,
            "author": req.body.author,
            "genre": req.body.genre
        }
    }

    const createBookEndpoint = `https://api.hubapi.com/crm/v3/objects/${CUSTOM_OBJECT_ID}`;
    try {
        await axios.post(createBookEndpoint, payload, { headers: HUBSPOT_HEADERS });
        res.redirect('/');
    } catch (err) {
        console.error(err);
        res.status(500).send('API Error');
    }
});

// Update a book and redirect to the homepage
app.post('/book/update', async (req, res) => {
    const payload = {
        properties: {
            "name": req.body.name,
            "author": req.body.author,
            "genre": req.body.genre
        }
    }
    const updateBookEndpoint = `https://api.hubapi.com/crm/v3/objects/${CUSTOM_OBJECT_ID}/${req.body.id}`;
    try {
        await axios.patch(updateBookEndpoint, payload, { headers: HUBSPOT_HEADERS });
        res.redirect('/');
    } catch (err) {
        console.error(err);
        res.status(500).send('API Error');
    }
});

// Start the server
app.listen(PORT, () => console.log('Listening on http://localhost:3000'));