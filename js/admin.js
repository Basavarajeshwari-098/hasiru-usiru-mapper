if(localStorage.getItem(
"adminLoggedIn") !== "true"){

    window.location.href =
    "adminlogin.html";

}

let trees =
JSON.parse(localStorage.getItem("trees")) || [];

updateDashboard();
displayTrees();
loadChart();

function updateDashboard(){

    document.getElementById(
    "treeCount").innerHTML =
    trees.length;

    let approved =
    trees.filter(tree =>
    tree.approved).length;

    document.getElementById(
    "approvedCount").innerHTML =
    approved;

    let healthy =
    trees.filter(tree =>
    tree.health === "Healthy").length;

    document.getElementById(
    "healthyCount").innerHTML =
    healthy;

}

function displayTrees(filteredTrees = trees){

    let table =
    document.getElementById(
    "treeTable");

    table.innerHTML = "";

    filteredTrees.forEach(
    (tree,index) => {

        if(!tree.health){

            tree.health =
            "Healthy";
        }

        if(tree.approved ===
        undefined){

            tree.approved =
            false;
        }

        table.innerHTML += `

        <tr>

            <td>

                <img
                src="${tree.image}"
                width="80">

            </td>

            <td>${tree.name}</td>

            <td>${tree.location}</td>

            <td>${tree.type}</td>

            <td>

                <select
                onchange="changeHealth(${index}, this.value)"
                class="form-control">

                    <option
                    ${tree.health=="Healthy"?"selected":""}>
                    Healthy
                    </option>

                    <option
                    ${tree.health=="Moderate"?"selected":""}>
                    Moderate
                    </option>

                    <option
                    ${tree.health=="Poor"?"selected":""}>
                    Poor
                    </option>

                </select>

            </td>

            <td>

                ${tree.approved
                ? "✅ Approved"
                : "❌ Pending"}

            </td>

            <td>

                <button
                class="btn btn-success btn-sm"
                onclick="approveTree(${index})">

                Approve

                </button>

                <button
                class="btn btn-primary btn-sm"
                onclick="editTree(${index})">

                Edit

                </button>

                <button
                class="btn btn-danger btn-sm"
                onclick="deleteTree(${index})">

                Delete

                </button>

            </td>

        </tr>

        `;
    });

}

function approveTree(index){

    trees[index].approved = true;

    localStorage.setItem(
    "trees",
    JSON.stringify(trees));

    updateDashboard();
    displayTrees();

}

function changeHealth(index,
health){

    trees[index].health =
    health;

    localStorage.setItem(
    "trees",
    JSON.stringify(trees));

    updateDashboard();

}

function editTree(index){

    let tree = trees[index];

    let name =
    prompt("Edit Name",
    tree.name);

    let location =
    prompt("Edit Location",
    tree.location);

    let type =
    prompt("Edit Species",
    tree.type);

    trees[index] = {

        ...tree,
        name,
        location,
        type

    };

    localStorage.setItem(
    "trees",
    JSON.stringify(trees));

    displayTrees();

}

function deleteTree(index){

    if(confirm(
    "Delete Tree?")){

        trees.splice(index,1);

        localStorage.setItem(
        "trees",
        JSON.stringify(trees));

        updateDashboard();
        displayTrees();
        loadChart();

    }

}

function deleteAllTrees(){

    if(confirm(
    "Delete All Trees?")){

        localStorage.removeItem(
        "trees");

        location.reload();

    }

}

function searchTrees(){

    let text =
    document.getElementById(
    "searchInput")

    .value.toLowerCase();

    let filtered =
    trees.filter(tree =>

        tree.name.toLowerCase()
        .includes(text)

        ||

        tree.location.toLowerCase()
        .includes(text)

        ||

        tree.type.toLowerCase()
        .includes(text)

    );

    displayTrees(filtered);

}

function logout(){

    localStorage.removeItem(
    "adminLoggedIn");

    window.location.href =
    "adminlogin.html";

}

function toggleDarkMode(){

    document.body.classList
    .toggle("dark-mode");

}

/* CHART */

function loadChart(){

    let neem =
    trees.filter(t =>
    t.type=="Neem").length;

    let peepal =
    trees.filter(t =>
    t.type=="Peepal").length;

    let honge =
    trees.filter(t =>
    t.type=="Honge").length;

    let banyan =
    trees.filter(t =>
    t.type=="Banyan").length;

    new Chart(

    document.getElementById(
    "treeChart"),

    {

        type:"bar",

        data:{

            labels:[
            "Neem",
            "Peepal",
            "Honge",
            "Banyan"
            ],

            datasets:[{

                label:
                "Tree Count",

                data:[
                neem,
                peepal,
                honge,
                banyan
                ]

            }]

        }

    });

}

/* PDF */

function exportPDF() {

    let trees =
    JSON.parse(localStorage.getItem("trees")) || [];

    const { jsPDF } = window.jspdf;

    let doc = new jsPDF();

    // ==========================
    // TITLE
    // ==========================

    doc.setFontSize(22);

    doc.setTextColor(34, 139, 34);

    doc.text(
        "Hasiru Usiru Tree Report",
        105,
        20,
        { align: "center" }
    );

    // ==========================
    // DATE
    // ==========================

    let today = new Date();

    doc.setFontSize(12);

    doc.setTextColor(0,0,0);

    doc.text(
        "Generated Date: " +
        today.toLocaleDateString(),
        105,
        30,
        { align: "center" }
    );

    // ==========================
    // TABLE HEADER
    // ==========================

    let y = 45;

    doc.setFillColor(40, 167, 69);

    doc.rect(10, y, 190, 10, "F");

    doc.setTextColor(255,255,255);

    doc.setFontSize(11);

    doc.text("S.No", 14, y + 7);

    doc.text("Tree Name", 28, y + 7);

    doc.text("Location", 68, y + 7);

    doc.text("Species", 105, y + 7);

    doc.text("Health", 138, y + 7);

    doc.text("Approval", 168, y + 7);

    y += 15;

    // ==========================
    // TREE DATA
    // ==========================

    doc.setTextColor(0,0,0);

    trees.forEach((tree, index) => {

        doc.text(
            String(index + 1),
            15,
            y
        );

        doc.text(
            tree.name || "-",
            28,
            y
        );

        doc.text(
            tree.location || "-",
            68,
            y
        );

        doc.text(
            tree.type || "-",
            105,
            y
        );

        doc.text(
            tree.health || "Healthy",
            138,
            y
        );

        doc.text(
            tree.approved
            ? "Approved"
            : "Pending",
            168,
            y
        );

        y += 10;

        // NEW PAGE

        if(y > 270){

            doc.addPage();

            y = 20;
        }

    });

    // ==========================
    // TOTAL TREES
    // ==========================

    y += 10;

    doc.setFontSize(14);

    doc.setTextColor(0,0,0);

    doc.text(
        "Total Trees: " +
        trees.length,
        14,
        y
    );

    // ==========================
    // SAVE PDF
    // ==========================

    doc.save("Tree_Report.pdf");

}