let loot = [];

const partyMembers = document.getElementById("partymembers");

const lootName = document.getElementById("LootName");

const lootNumber = document.getElementById("lootValue");

const addLootButton = document.getElementById("addlootButton");

const validationMessage = document.getElementById("validationMessage");

const splitButton = document.getElementById("splitButton");

const noLootMessage = document.getElementById("noLootMessage");

const listTotalRow = document.getElementById("listTotalRow");

const splitResults = document.getElementById("splitResults");

const splitTotal = document.getElementById("splitTotal");

const lootPerMember = document.getElementById("lootPerMember");

const splitMessage = document.getElementById("splitMessage");

const lootQuantity = document.getElementById("lootQuantity");

const lootRows = document.getElementById("lootRows");

const totalLoot = document.getElementById("totalLoot");

const resetButton = document.getElementById("resetButton");

const STORAGE_KEY = "lootSplitterState";

let partySize = 1;



function updateUI()
{
    const members = Number(partyMembers.value);
    let partyValid = false; 
    let totalValue = 0;
    let perMember = 0;

    lootRows.innerHTML = "";

    for (let i = 0; i < loot.length; i++)
    {
        totalValue += loot[i].value * loot[i].quantity;
    }

    for (let i = 0; i < loot.length; i++) {


    const row = document.createElement("div");
    row.className = "loot-row";

    const nameCell = document.createElement("div");
    nameCell.className = "loot-cell";
    nameCell.innerText = loot[i].name;

    const valueCell = document.createElement("div");
    valueCell.className = "loot-cell";
    valueCell.innerText = loot[i].value.toFixed(2);

    const quantityCell = document.createElement("div");
    quantityCell.className = "loot-cell";
    quantityCell.innerText = loot[i].quantity;

    const actionCell = document.createElement("div");
    actionCell.className = "loot-cell loot-actions";

    const removeBtn = document.createElement("button");
    removeBtn.innerText = "Remove";
    removeBtn.addEventListener("click", function () {
        removeLoot(i);
    });

    actionCell.appendChild(removeBtn);

    row.appendChild(nameCell);
    row.appendChild(valueCell);
    row.appendChild(quantityCell);
    row.appendChild(actionCell);

    lootRows.appendChild(row);
    
    }

    if (Number.isInteger(members) && members >= 1)
    {
        partyValid = true;
    }

    if (partyValid && loot.length > 0)
    {
        perMember = totalValue / members;
    }

    if (partyValid && loot.length > 0)
    {
        splitButton.disabled = false;
    }
    else 
    {
        splitButton.disabled = true;
    }

    if (loot.length === 0)
    {
        noLootMessage.classList.remove("hidden");
        listTotalRow.classList.add("hidden");
    }
    else 
    {
        noLootMessage.classList.add("hidden");
        listTotalRow.classList.remove("hidden");
    }
    if (partyValid && loot.length > 0)
    {
        splitResults.classList.remove("hidden");
    }
    else 
    {
        splitResults.classList.add("hidden");
    }
    totalLoot.innerText = totalValue.toFixed(2);
    splitTotal.innerText = totalValue.toFixed(2);
    lootPerMember.innerText = perMember.toFixed(2);



}

function removeLoot(index)
{
    loot.splice(index,1);
    saveState();
    updateUI();
}

function addLoot()
{
    const itemName = lootName.value;
    const itemValue = Number(lootNumber.value);
    const itemQuantity = Number(lootQuantity.value);

    if (itemName === "" )
    {
        validationMessage.innerHTML = "you need to enter an item name";
    }
    else if (lootNumber.value === "" || !Number.isFinite(itemValue))
    {
        validationMessage.innerHTML = "you need to enter a valid number";
    }
    else if (itemValue < 0)
    {
        validationMessage.innerHTML = "must be a positive number";
    }
    else if (lootQuantity.value === "" || !Number.isInteger(itemQuantity) || itemQuantity < 1)
    {
        validationMessage.innerHTML = "Quantity must be a valid positive number";
    }
    else 
    { 
    loot.push({name: itemName, value: itemValue, quantity: itemQuantity});
    saveState();
    validationMessage.innerHTML = "";
    lootName.value = "";
    lootNumber.value = "";
    lootQuantity.value = "";
    updateUI();
    }
}

function saveState()
{
    const state = { loot: loot, partySize: partySize};
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function restoreState()
{
    const localSave = localStorage.getItem(STORAGE_KEY);

    if (localSave !== null)
    {
        try 
        {
            const parsed = JSON.parse(localSave)

            if (parsed !== null && typeof parsed === "object" && Array.isArray(parsed.loot))
            {
                for(let i = 0; i < parsed.loot.length; i++)
                {
                    const item = parsed.loot[i];

                    if(item !== null
                        && typeof item === "object"
                        && typeof item.name === "string"
                        && item.name !== ""
                        && Number.isFinite(item.value)
                        && item.value >= 0
                        && Number.isInteger(item.quantity)
                        && item.quantity >= 1)
                        {
                            loot.push({ name: item.name, value: item.value, quantity: item.quantity });
                        }

                }
                if ((Number.isInteger(parsed.partySize) && parsed.partySize >= 1))
                {
                    partySize = parsed.partySize;
                }
            }
        }
        catch (error)
        {
            console.error("Error: saved data could not be read referring to default status", error.message);
        }
    }
    partyMembers.value = partySize;
}

function resetAll()
{
    loot = [];
    partySize = 1;
    partyMembers.value = 1;
    localStorage.removeItem(STORAGE_KEY)
    updateUI();
}

function syncToServer() {

    const payload = {
        studentId: "yourID",
        state: {
            loot: loot,
            partySize: partySize
        }
    };

    fetch("https://goldtop.hopto.org/save/yourID", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
    })
    .then(response => response.json())
    .then(data => {
        // display success message
    })
    .catch(error => {
        // display error message
    });
}

function loadFromServer() {

    fetch("https://goldtop.hopto.org/load/yourID")
    .then(response => response.json())
    .then(data => {

        if (data.status === "loaded") {

            // validate structure
            // assign loot and partySize
            // call saveState()
            // call updateUI()

        }
    })
    .catch(error => {
        // display error message
    });
}


splitButton.addEventListener("click", updateUI);
addLootButton.addEventListener("click", addLoot);
partyMembers.addEventListener("input", function ()
{
    const members = Number(partyMembers.value);

    if (Number.isInteger(members) && members >= 1)
    {
        partySize = members;
        saveState();
    }

    updateUI();
});
resetButton.addEventListener("click", resetAll);

restoreState();
updateUI();