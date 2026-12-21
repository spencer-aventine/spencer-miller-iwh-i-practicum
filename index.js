const express = require('express');
const axios = require('axios');
const app = express();

app.set('view engine', 'pug');
app.use(express.static(__dirname + '/public'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

require('dotenv').config();

// * Please DO NOT INCLUDE the private app access token in your repo. Don't do this practicum in your normal account.
const PRIVATE_APP_ACCESS = process.env.HUBSPOT_ACCESS_TOKEN;
const OBJECT_TYPE_ID = process.env.HUBSPOT_OBJECT_TYPE_ID;

const apiUrl = `https://api.hubapi.com/crm/v3/objects/${OBJECT_TYPE_ID}`;

const headers = {
    Authorization: `Bearer ${PRIVATE_APP_ACCESS}`,
    'Content-Type': 'application/json'
};

app.get('/update-cobj', (req, res) => {
    res.render('updates', {
        title: 'Update Custom Object Form | Integrating With HubSpot I Practicum'
    });
});

// Fetch every page of vinyl albums, requesting the three fields shown in the table.
app.get('/', async (req, res) => {
    const title = 'Vinyl albums';
    const data = [];
    let after;

    try {
        do {
            const response = await axios.get(apiUrl, {
                headers,
                params: { properties: 'name,artist,release_year', limit: 100, after },
                timeout: 10000
            });
            data.push(...response.data.results);
            after = response.data.paging?.next?.after;
        } while (after != null);

        res.render('homepage', { title, data });
    } catch (error) {
        console.error('HubSpot album lookup failed:', error.response?.status || error.code);
        res.status(502).render('homepage', {
            title,
            data: [],
            error: 'Could not load albums from HubSpot. Check your connection and try again.'
        });
    }
});

// Create a vinyl album using the three fields from updates.pug.
app.post('/update-cobj', async (req, res) => {
    const { name, artist, release_year } = req.body;

    if (typeof name !== 'string' || !name.trim() ||
        typeof artist !== 'string' || !artist.trim() ||
        typeof release_year !== 'string' || !/^[1-9]\d{3}$/.test(release_year)) {
        return res.status(400).send('Enter an album name, artist and four-digit release year.');
    }

    const properties = {
        name: name.trim(),
        artist: artist.trim(),
        release_year
    };

    try {
        await axios.post(apiUrl, { properties }, { headers, timeout: 10000 });
        res.redirect(303, '/');
    } catch (error) {
        // Log only the status because the full Axios error can contain the token.
        console.error('HubSpot album creation failed:', error.response?.status || error.code);
        res.status(502).send('Could not confirm the save. Check the album list in HubSpot before trying again.');
    }
});

/** 
* * This is sample code to give you a reference for how you should structure your calls. 

* * App.get sample
app.get('/contacts', async (req, res) => {
    const contacts = 'https://api.hubspot.com/crm/v3/objects/contacts';
    const headers = {
        Authorization: `Bearer ${PRIVATE_APP_ACCESS}`,
        'Content-Type': 'application/json'
    }
    try {
        const resp = await axios.get(contacts, { headers });
        const data = resp.data.results;
        res.render('contacts', { title: 'Contacts | HubSpot APIs', data });      
    } catch (error) {
        console.error(error);
    }
});

* * App.post sample
app.post('/update', async (req, res) => {
    const update = {
        properties: {
            "favorite_book": req.body.newVal
        }
    }

    const email = req.query.email;
    const updateContact = `https://api.hubapi.com/crm/v3/objects/contacts/${email}?idProperty=email`;
    const headers = {
        Authorization: `Bearer ${PRIVATE_APP_ACCESS}`,
        'Content-Type': 'application/json'
    };

    try { 
        await axios.patch(updateContact, update, { headers } );
        res.redirect('back');
    } catch(err) {
        console.error(err);
    }

});
*/


// * Localhost
app.listen(3002, () => console.log('Listening on http://localhost:3002'));
