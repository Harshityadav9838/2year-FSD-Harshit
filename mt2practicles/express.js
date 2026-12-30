const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

// Home route
app.get('/', (req, res) => {
    fs.readFile(path.join(__dirname, 'public', 'index.html'), (err, data) => {
        if (err) {
            res.status(500).send('Error loading Home page');
        } else {
            res.send(data.toString());
        }
    });
});

// About route
app.get('/about', (req, res) => {
    fs.readFile(path.join(__dirname, 'public', 'about.html'), (err, data) => {
        if (err) {
            res.status(500).send('Error loading About page');
        } else {
            res.send(data.toString());
        }
    });
});

// Contact route
app.get('/contact', (req, res) => {
    fs.readFile(path.join(__dirname, 'public', 'contact.html'), (err, data) => {
        if (err) {
            res.status(500).send('Error loading Contact page');
        } else {
            res.send(data.toString());
        }
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});