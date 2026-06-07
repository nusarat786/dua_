const express = require('express');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = process.env.PORT || 2999;
const DATA_FILE = path.join(__dirname, 'data', 'dua.json');
const PUBLIC_DIR = path.join(__dirname, 'public');

app.use(express.json({ limit: '1mb' }));

async function readDuas() {
    const raw = await fs.readFile(DATA_FILE, 'utf8');
    const data = JSON.parse(raw);
    if (!Array.isArray(data)) {
        throw new Error('dua.json must contain an array');
    }
    return data;
}

async function writeDuas(duas) {
    if (!Array.isArray(duas)) {
        throw new Error('Expected an array of duas');
    }
    await fs.writeFile(DATA_FILE, JSON.stringify(duas, null, 2) + '\n', 'utf8');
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
        const duas = await readDuas();
        const dua = normalizeDua(req.body);
        duas.push(dua);
        await writeDuas(duas);
        res.status(201).json(dua);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

app.put('/api/duas/:id', async function (req, res) {
    try {
        const duas = await readDuas();
        const index = duas.findIndex(function (d) { return d.id === req.params.id; });
        if (index === -1) {
            res.status(404).json({ error: 'Dua not found' });
            return;
        }
        const updated = normalizeDua(Object.assign({}, duas[index], req.body, { id: req.params.id }));
        duas[index] = updated;
        await writeDuas(duas);
        res.json(updated);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

app.delete('/api/duas/:id', async function (req, res) {
    try {
        const duas = await readDuas();
        const index = duas.findIndex(function (d) { return d.id === req.params.id; });
        if (index === -1) {
            res.status(404).json({ error: 'Dua not found' });
            return;
        }
        duas.splice(index, 1);
        await writeDuas(duas);
        res.json({ ok: true });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

app.get('/api/health', function (req, res) {
    res.json({ ok: true });
});

app.use(express.static(PUBLIC_DIR));

app.listen(PORT, function () {
    console.log('Dua Reader running at http://localhost:' + PORT);
});
