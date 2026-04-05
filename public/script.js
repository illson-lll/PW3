document.addEventListener('DOMContentLoaded', function () {
    const btnRegister = document.getElementById("reg");
    if (btnRegister) {
        btnRegister.addEventListener('click', () => {
            validateForm();
        });
    }
    const btnReset = document.getElementById("reset");
    if (btnReset) {
        btnReset.addEventListener('click', () => {
            resetForm();
        });
    }
    loadStations()
});
const stationsList = document.getElementById("StationsList")
const selectStationId = document.getElementById("selectStationId")
let StationsJSON = [];

async function registerStation() {
    const stationData = {
        ownerName: document.getElementById('InputName').value,
        address: document.getElementById('InputAddress').value,
        objectType: document.getElementById('InputTypeObject').value,
        panelType: document.getElementById('InputTypePanels').value,
        wattage: document.getElementById('InputWattage').value,
        quantity: document.getElementById('InputQuantity').value,
        batteryType: document.getElementById('InputTypeBattery').value,
        capacity: document.getElementById('InputСapacity').value
    };

    try {
        const response = await fetch('/api/stations', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(stationData)
        });

        const result = await response.json();

        if (result.success) {
            console.log('Дані збережено в JSON!');
        }
    } catch (error) {
        console.error('Помилка відправки:', error);
    }
}

function resetForm() {

    document.getElementById('InputName').value = "";
    document.getElementById('InputAddress').value = "";
    document.getElementById('InputWattage').value = "";
    document.getElementById('InputQuantity').value = "";
    document.getElementById('InputСapacity').value = "";
    document.getElementById('InputTypeObject').value = "0";
    document.getElementById('InputTypePanels').value = "0";
    document.getElementById('InputTypeBattery').value = "0";
    document.getElementById('InputName').classList.remove('is-invalid');
    document.getElementById('InputAddress').classList.remove('is-invalid');
    document.getElementById('InputTypeObject').classList.remove('is-invalid');
    document.getElementById('InputTypePanels').classList.remove('is-invalid');
    document.getElementById('InputWattage').classList.remove('is-invalid');
    document.getElementById('InputQuantity').classList.remove('is-invalid');
    document.getElementById('InputTypeBattery').classList.remove('is-invalid');
    document.getElementById('InputСapacity').classList.remove('is-invalid');
}

function validateForm() {
    let isValid = true;
    const fields = [
        'InputName', 'InputAddress', 'InputTypeObject',
        'InputTypePanels', 'InputWattage', 'InputQuantity',
        'InputTypeBattery', 'InputСapacity'
    ];

    fields.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            if (!el.value || el.value === "0") {
                isValid = false;
                const parent = el.closest('.input-group') || el.parentElement;
                parent.classList.add('shake');
                el.classList.add('is-invalid');

                setTimeout(() => parent.classList.remove('shake'), 400);
            } else {
                el.classList.remove('is-invalid');
            }
        }
    });

    if (isValid) {
    registerStation()
        loadStations();
    };
}
async function getStations() {
    try {
        const response = await fetch('/api/stations');
        const stations = await response.json();
        return stations;
    } catch (error) {
        console.error('Error loading stations:', error);
    }
}

async function loadStations() {
    try {
        const response = await fetch('/api/stations');
        const stations = await response.json();
        displayStations(stations);
    } catch (error) {
        console.error('Error loading stations:', error);
    }
}
function parseStation(station) {
    if (!station) return; 

    stationsList.innerHTML = ` 
    
    <div class="card">
  <h5 class="card-header">ID: ${station.ID ? station.ID.slice(-6) : '---'}</h5> 
  <div class="card-body">
          <p><span class="label"><b>Власник:</b></span> ${station.ownerName}</p> 
        <p><span class="label"><b>Адреса:</b></span> ${station.address}</p> 
        <p><span class="label"><b>Потужність:</b></span> ${parseFloat(station.wattage || 0) * parseInt(station.quantity || 1)} кВт</p> 
        <p><span class="label"><b>Дата реєстрації:</b></span> ${new Date(station.createdAt).toLocaleDateString('uk-UA')}</p> 
       
<button class="btn btn-danger btn-sm" onclick="deleteStation('${station.ID}')">Видалити</button> 
  </div>
</div>`;

}


function displayStations(stations) {
    console.log(stations.length);
    if (stations.length === 0) {
        selectStationId.innerHTML = '<option disabled selected value="all">Немає записів...</option>';
        return;
    }

    const options = stations.map(station =>
        `<option value="${station.ID}">${station.ID}</option>`
    ).join('')
    selectStationId.textContent = "";
    selectStationId.innerHTML = '<option selected value="all">Показати всі...</option>' + options;
}

selectStationId.addEventListener('change', async function () {
    let stations = await getStations();
    const selectedId = this.value;
    if (selectedId !== "all") {
        const filtered = stations.filter(station => station.ID === selectedId);
        if (filtered.length > 0) {

            parseStation(filtered[0]);
        }
    }
    else {
        stationsList.innerHTML = "";
        loadStations();
    }
})


async function deleteStation(id) {
    if (!confirm('Ви впевнені, що хочете видалити цю станцію?')) return;

    try {
        const response = await fetch(`/api/stations/${id}`, {
            method: 'DELETE'
        });

        const result = await response.json();

        if (result.success) {
            console.log('Видалено успішно');
         stationsList.innerHTML = "";

            await loadStations(); 
        } else {
            alert('Помилка при видаленні: ' + result.message);
        }
    } catch (error) {
        console.error('Помилка запиту на видалення:', error);
    }
}