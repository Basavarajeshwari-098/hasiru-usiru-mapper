
// ===============================
// CHECK LOGIN
// ===============================

let currentUser =
JSON.parse(localStorage.getItem(
"currentUser"
));

if(!currentUser){

    window.location.href =
    "login.html";
}

// ===============================
// LOAD TREES
// ===============================

let trees =
JSON.parse(localStorage.getItem(
"trees"
)) || [];

// ===============================
// CREATE MAP
// ===============================

// ===============================
// INDIA MAP ONLY
// ===============================

var map = L.map('map', {

    center: [22.9734, 78.6569], // India center

    zoom: 5,

    minZoom: 5,

    maxZoom: 18,

    // Restrict map to India only
    maxBounds: [

        [6.0, 68.0],   // South-West India

        [38.0, 98.0]   // North-East India

    ],

    maxBoundsViscosity: 1.0

});

// ===============================
// MAP LAYER
// ===============================

L.tileLayer(

'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',

{
    attribution:
    '© OpenStreetMap',
    noWrap: true
}

).addTo(map);

// Force map inside India
map.setMaxBounds([

    [6.0, 68.0],

    [38.0, 98.0]

]);


// ===============================
// SHOW SAVED TREES
// ===============================

trees.forEach(tree => {

    L.marker([tree.lat, tree.lng])
    .addTo(map)
    .bindPopup(`
    <b>Tree:</b>
    ${tree.name}
    <br>
    <b>Location:</b>
    ${tree.location}
    <br>
    <b>Species:</b>
    ${tree.type}
    <br>
    <b>Added By:</b>
    ${tree.user}
    <br>
    <img src="${tree.image}"
    width="150">
    `);

});

// ===============================
// SAVE TREE
// ===============================


function saveTree(){

    let name =
    document.getElementById(
    "treeName"
    ).value;

    let location =
    document.getElementById(
    "treeLocation"
    ).value;

    let type =
    document.getElementById(
    "treeType"
    ).value;

    let image =
    document.getElementById(
    "treeImage"
    ).files[0];

    // VALIDATION

    if(name === "" ||
       location === ""){

        alert(
        "Please Enter Tree Name and Location"
        );

        return;
    }

    if(!image){

        alert(
        "Please Upload Image"
        );

        return;
    }

    let reader =
    new FileReader();

    reader.onload =
    function(e){

        let imageData =
        e.target.result;

        // LOCATION SEARCH

        fetch(

`https://nominatim.openstreetmap.org/search?format=json&q=${location},India`

        )

        .then(response =>
        response.json())

        .then(data => {

            if(data.length === 0){

                alert(
                "Location Not Found"
                );

                return;
            }

            // GET LAT LNG

            let lat =
            parseFloat(
            data[0].lat
            );

            let lng =
            parseFloat(
            data[0].lon
            );

            // GET USER

            let currentUser =
            JSON.parse(
            localStorage.getItem(
            "currentUser"
            ));

            // SAVE TREE

            trees.push({

                name:name,
                location:location,
                type:type,
                image:imageData,
                lat:lat,
                lng:lng,

                user:
                currentUser ?
                currentUser.username
                : "Unknown"

            });

            localStorage.setItem(

                "trees",

                JSON.stringify(
                trees
                )

            );

            // ADD MARKER

            L.marker([lat,lng])

            .addTo(map)

            .bindPopup(`

            <b>${name}</b>
            <br>
            ${location}

            `)

            .openPopup();

            // MOVE MAP

            map.setView(
            [lat,lng],
            10
            );

            // RESET FORM

            document.getElementById(
            "treeName"
            ).value = "";

            document.getElementById(
            "treeLocation"
            ).value = "";

            document.getElementById(
            "treeImage"
            ).value = "";

            // REFRESH

            updateDashboard();
            displayTrees();

            alert(
            "Tree Saved Successfully"
            );

        })

        .catch(error => {

            alert(
            "Error Finding Location"
            );

        });

    };

    reader.readAsDataURL(
    image
    );

}


// ===============================
// UPDATE DASHBOARD
// ===============================

function updateDashboard(){

    let totalTrees =
    trees.length;

    let oxygen =
    totalTrees * 10;

    document.getElementById(
    "treeCount"
    ).innerHTML =
    totalTrees;

    document.getElementById(
    "oxygenScore"
    ).innerHTML =
    oxygen;

    let pollutionText =
    "Low 🟢";

    if(totalTrees <= 5){

        pollutionText =
        "High 🔴";

    }

    else if(totalTrees <= 15){

        pollutionText =
        "Moderate 🟡";

    }

    document.getElementById(
    "pollutionLevel"
    ).innerHTML =
    pollutionText;

}

// ===============================
// DISPLAY TREES
// ===============================


// ===============================
// DISPLAY TREES
// ===============================

function displayTrees(){

    let treeList =
    document.getElementById(
    "treeList"
    );

    if(!treeList) return;

    treeList.innerHTML = "";

    trees.forEach((tree,index)=>{

        treeList.innerHTML += `

        <div class="col-md-4 mb-4">

            <div class="card shadow">

                <img src="${tree.image}"
                class="card-img-top"
                style="height:220px;
                object-fit:cover;">

                <div class="card-body">

                    <h3 class="text-success">
                    ${tree.name}
                    </h3>

                    <p>
                    <b>Location:</b>
                    ${tree.location}
                    </p>

                    <p>
                    <b>Species:</b>
                    ${tree.type}
                    </p>

                    <p>
                    <b>Added By:</b>
                    ${tree.user}
                    </p>

                    <!-- EDIT BUTTON -->

                    <button
                    class="btn btn-primary w-100 mb-2"
                    onclick="editTree(${index})">

                    Edit Tree

                    </button>

                    <!-- DELETE BUTTON -->

                    <button
                    class="btn btn-danger w-100"
                    onclick="deleteTree(${index})">

                    Delete Tree

                    </button>

                </div>

            </div>

        </div>

        `;

    });

}
// ===============================
// EDIT TREE FUNCTION
// ===============================

function editTree(index){

    let tree =
    trees[index];

    let newName =
    prompt(
    "Edit Tree Name",
    tree.name
    );

    let newLocation =
    prompt(
    "Edit Location",
    tree.location
    );

    let newType =
    prompt(
    "Edit Species",
    tree.type
    );

    if(newName &&
       newLocation &&
       newType){

        trees[index].name =
        newName;

        trees[index].location =
        newLocation;

        trees[index].type =
        newType;

        localStorage.setItem(

            "trees",

            JSON.stringify(
            trees
            )

        );

        displayTrees();

        alert(
        "Tree Updated Successfully"
        );

    }

}



// ===============================
// DELETE TREE
// ===============================

function deleteTree(index){

    let confirmDelete =
    confirm(
    "Delete this tree?"
    );

    if(confirmDelete){

        trees.splice(index,1);

        localStorage.setItem(
        "trees",
        JSON.stringify(trees)
        );

        displayTrees();
        updateDashboard();

    }

}

// ===============================
// LOGOUT
// ===============================

function logoutUser(){

    localStorage.removeItem(
    "currentUser"
    );

    window.location.href =
    "login.html";

}

// ===============================
// CURRENT LOCATION
// ===============================

navigator.geolocation
.getCurrentPosition(

function(position){

    let lat =
    position.coords.latitude;

    let lng =
    position.coords.longitude;

    L.marker([lat,lng])
    .addTo(map)
    .bindPopup(
    "📍 You Are Here"
    );

});

// ===============================
// INITIAL LOAD
// ===============================

updateDashboard();
displayTrees();
