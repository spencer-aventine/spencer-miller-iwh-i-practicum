# Vinyl Album Collection

[View Vinyl Albums in the HubSpot developer test account](https://app-eu1.hubspot.com/contacts/150038819/objects/2-258683179/views/all/list)

This Node.js app lets you browse a vinyl collection and add albums to HubSpot. The homepage reads the collection from HubSpot each time it loads. When you save an album, the app creates a CRM record and takes you back to the updated table.

Built for the [Integrating With HubSpot I: Foundations practicum](https://app.hubspot.com/academy/l/tracks/1092124/1093824/5493?language=en).

## Run locally

You'll need Node.js, npm and a private app access token for a HubSpot developer test account. The app needs `crm.objects.custom.read` and `crm.objects.custom.write` to list and create albums.

1. Clone the repository and install the dependencies.

   ```bash
   git clone https://github.com/spencer-aventine/spencer-miller-iwh-i-practicum.git
   cd spencer-miller-iwh-i-practicum
   npm install
   ```

2. Create a file named `.env` alongside `index.js`.

   ```dotenv
   HUBSPOT_ACCESS_TOKEN=your_private_app_access_token
   HUBSPOT_OBJECT_TYPE_ID=2-258683179
   ```

   Replace the token placeholder with the access token from the app installed in the test account. The object ID above belongs to the linked collection. If you use a different test account, create the properties listed below and use that account's object ID. Keep the token private. Git ignores `.env`.

3. Start the server.

   ```bash
   node index.js
   ```

4. Open [the collection](http://localhost:3002/) in your browser.

## Add an album

Click **Add to this table**, enter the album details and click **Save record**. For example, enter *Abbey Road*, *The Beatles* and *1969*. Saving the form creates a record in the connected HubSpot account. Check that the new row appears on the homepage and in the HubSpot list.

All three fields are required.

| Field | HubSpot internal name | Type |
| --- | --- | --- |
| Name | `name` | Single-line text |
| Artist | `artist` | Single-line text |
| Release year | `release_year` | Number, four digits |

## How it works

Express handles the three routes below. Axios sends requests to the HubSpot CRM API, Pug renders the pages and dotenv loads the local configuration.

| Route | Behaviour |
| --- | --- |
| `GET /` | Fetches albums from HubSpot in pages of up to 100 records and displays them in a table. |
| `GET /update-cobj` | Displays the form for a new album. |
| `POST /update-cobj` | Validates the fields, creates an album in HubSpot and redirects to the homepage after a successful save. |
