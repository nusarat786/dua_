const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const { MongoClient } = require('mongodb');
const dns = require('dns');
require('dotenv').config();

// Override DNS servers to handle SRV resolution failures in Node.js for MongoDB Atlas
try {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch (err) {
    console.warn('Warning: Could not set custom DNS servers, fallback connection might fail:', err.message);
}

const app = express();
const PORT = process.env.PORT || 2999;
const DATA_FILE = path.join(__dirname, 'data', 'dua.json');
const PUBLIC_DIR = path.join(__dirname, 'public');

app.use(express.json({ limit: '1mb' }));

const mongoUri = process.env.MONGODB_URI;
if (!mongoUri) {
    console.error('Error: MONGODB_URI is not defined in environment variables.');
    process.exit(1);
}

const client = new MongoClient(mongoUri);
let db;
let collection;

async function seedDatabaseIfEmpty() {
    try {
        const count = await collection.countDocuments();
        if (count === 0) {
            console.log('Database collection is empty. Attempting to seed from data/dua.json...');
            try {
                const raw = await fs.readFile(DATA_FILE, 'utf8');
                const data = JSON.parse(raw);
                if (Array.isArray(data) && data.length > 0) {
                    const normalized = data.map(normalizeDua);
                    await collection.insertMany(normalized);
                    console.log(`Successfully seeded ${normalized.length} duas into MongoDB.`);
                }
            } catch (fsErr) {
                console.log('No local dua.json found or failed to read it. Skipping seeding.', fsErr.message);
            }
        }
    } catch (err) {
        console.error('Error checking or seeding database:', err);
    }
}

async function readDuas() {
    return await collection.find({}, { projection: { _id: 0 } }).toArray();
}

async function writeDuas(duas) {
    if (!Array.isArray(duas)) {
        throw new Error('Expected an array of duas');
    }
    await collection.deleteMany({});
    if (duas.length > 0) {
        await collection.insertMany(duas);
    }
}

function normalizeDua(dua) {
    return {
        id: dua.id || 'dua-' + Date.now().toString(36),
        duaName: dua.duaName || '',
        arabicText: dua.arabicText || '',
        gujaratiArabicText: dua.gujaratiArabicText || '',
        translationText: dua.translationText || ''
    };
}

app.get('/api/duas', async function (req, res) {
    try {
        const duas = await readDuas();
        res.json(duas);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/duas', async function (req, res) {
    try {
        const duas = req.body.map(normalizeDua);
        await writeDuas(duas);
        res.json(duas);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

app.post('/api/duas', async function (req, res) {
    try {
        const dua = normalizeDua(req.body);
        const exists = await collection.findOne({ id: dua.id });
        if (exists) {
            res.status(400).json({ error: 'Dua with this ID already exists' });
            return;
        }
        await collection.insertOne(dua);
        res.status(201).json(dua);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

app.put('/api/duas/:id', async function (req, res) {
    try {
        const duaId = req.params.id;
        const existing = await collection.findOne({ id: duaId });
        if (!existing) {
            res.status(404).json({ error: 'Dua not found' });
            return;
        }
        const updated = normalizeDua(Object.assign({}, existing, req.body, { id: duaId }));
        delete updated._id;
        await collection.replaceOne({ id: duaId }, updated);
        res.json(updated);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

app.delete('/api/duas/:id', async function (req, res) {
    try {
        const duaId = req.params.id;
        const result = await collection.deleteOne({ id: duaId });
        if (result.deletedCount === 0) {
            res.status(404).json({ error: 'Dua not found' });
            return;
        }
        res.json({ ok: true });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

app.get('/api/health', function (req, res) {
    res.json({ ok: true });
});

app.use(express.static(PUBLIC_DIR));

async function startServer() {
    try {
        await client.connect();
        console.log('Connected to MongoDB');
        db = client.db(process.env.DB_NAME || 'dua_db');
        collection = db.collection('duas');
        
        await seedDatabaseIfEmpty();
        
        app.listen(PORT, function () {
            console.log('Dua Reader running at http://localhost:' + PORT);
        });
    } catch (err) {
        console.error('Failed to start server due to MongoDB connection error:', err);
        process.exit(1);
    }
}

startServer();
