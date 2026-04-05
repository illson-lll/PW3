const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = 3000;
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));
const DATA_FILE = path.join(__dirname, 'data', 'stations.json');


function readData() {
    try {
        if (!fs.existsSync(DATA_FILE)) {
            return [];
        }
        const data = fs.readFileSync(DATA_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Помилка читання даних:', error);
        return [];
    }
}

function writeData(data) {
    try {
        const dir = path.dirname(DATA_FILE);
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
        return true;
    } catch (error) {
        console.error('Помилка запису даних:', error);
        return false;
    }
}

app.get('/api/stations', (req, res) => {
    const stations = readData();
    res.json(stations);
});


app.post('/api/stations', (req, res) => {
    try {
        const newStation = {
            ID: Date.now().toString(),
            ownerName: req.body.ownerName,
            address: req.body.address,  
            objectType: req.body.objectType,     
            panelType: req.body.panelType,       
            wattage: req.body.wattage,           
            quantity: req.body.quantity,         
            batteryType: req.body.batteryType,
            capacity: req.body.capacity,         
            createdAt: new Date().toISOString()
        };
        const stations = readData();
        stations.push(newStation);
        if (writeData(stations)) {
            res.status(201).json({
                success: true,
                message: 'Станцію успішно зареєстровано',
                data: newStation
            });
        } else {

            7

            throw new Error('Помилка запису даних');
        }
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Помилка реєстрації споживача',
            error: error.message
        });
    }
});

app.delete('/api/stations/:id', (req, res) => {
    try {
        const idToDelete = req.params.id; 
        const stations = readData();

        const filteredStations = stations.filter(s => String(s.ID) !== String(idToDelete));

        if (writeData(filteredStations)) {
            res.json({ success: true, message: 'Станцію видалено' });
        } else {
            throw new Error('Помилка запису даних');
        }
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});
app.listen(PORT, () => {
    console.log(`Сервер запущено на http://localhost:${PORT}`);
});
