// This is the address where the backend API is running.
let apiURL = "/api";

// Stores the ID of the volunteer currently selected.
let currentVolunteerId = "";

// Stores the ID of the task currently selected.
let selectedTaskId = "";

// Stores all volunteer information received from the database.
let volunteers = [];

function showMessage(message) {
    let toastText = document.getElementById("toast-text");
    let toastElement = document.getElementById("toast");

    if (toastText && toastElement && typeof bootstrap !== "undefined") {
        toastText.textContent = message;
        let toast = new bootstrap.Toast(toastElement);
        toast.show();
    } else {
        alert(message);
    }
}

// Helper function to switch back to the My Info tab automatically
function switchToMyInfoTab() {
    let myInfoTab = document.querySelector('[data-bs-target="#view-my-info"]');
    if (myInfoTab) {
        let tab = new bootstrap.Tab(myInfoTab);
        tab.show();
    }
}

// Helper function to populate the top-right profile switcher dropdown
function updateProfileSwitcher() {
    let switcher = document.getElementById("user-switcher");
    if (!switcher) return;

    switcher.innerHTML = "";
    volunteers.forEach(function (volunteer) {
        let option = document.createElement("option");
        option.value = volunteer._id;
        option.textContent = volunteer.name;

        if (volunteer._id === currentVolunteerId) {
            option.selected = true;
        }

        switcher.appendChild(option);
    });

    switcher.onchange = function () {
        currentVolunteerId = this.value;
        let selectedVolunteer = volunteers.find(v => v._id === currentVolunteerId);
        if (selectedVolunteer) {
            displayVolunteerDetails(selectedVolunteer);
            showMessage("Switched profile to " + selectedVolunteer.name);
        }
    };
}

// Load all volunteers when the page opens
async function loadVolunteers() {
    try {
        let response = await fetch(apiURL + "/volunteers");
        if (!response.ok) {
            throw new Error("Could not load volunteers");
        }

        volunteers = await response.json();

        // Keep the currently selected user if one is already active; otherwise default to Alex Morgan
        let currentVolunteer = volunteers.find(v => v._id === currentVolunteerId) ||
            volunteers.find(v => v.name === "Alex Morgan");

        if (currentVolunteer) {
            currentVolunteerId = currentVolunteer._id;
            displayVolunteerDetails(currentVolunteer);
        }

        displayVolunteers();
        updateProfileSwitcher();
        displayTasks();
        displayAssignedTasks();
        displayCandidates();

    } catch (error) {
        console.log(error);
        showMessage("Could not load volunteers.");
    }
}

// Display all volunteers in the Your Team section
function displayVolunteers() {
    let volunteerList = document.getElementById("volunteer-list");
    if (!volunteerList) return;

    volunteerList.innerHTML = "";

    volunteers.forEach(function (volunteer) {
        let listItem = document.createElement("li");
        listItem.className = "list-group-item";

        let volunteerButton = document.createElement("button");
        volunteerButton.type = "button";
        volunteerButton.className = "btn btn-link";
        volunteerButton.textContent = volunteer.name;
        volunteerButton.dataset.volunteerId = volunteer._id;

        volunteerButton.addEventListener("click", function () {
            currentVolunteerId = volunteer._id;
            displayVolunteerDetails(volunteer);
        });

        listItem.appendChild(volunteerButton);
        volunteerList.appendChild(listItem);
    });
}

// Display information about the selected volunteer on both the Manager view and My Info view
function displayVolunteerDetails(volunteer) {
    // 1. Update Manager details view
    let details = document.getElementById("volunteer-details");
    if (details) {
        details.innerHTML = "";

        let name = document.createElement("h5");
        name.textContent = volunteer.name;
        details.appendChild(name);

        if (volunteer.skills && volunteer.skills.length > 0) {
            let heading = document.createElement("p");
            heading.textContent = "Skills:";
            details.appendChild(heading);

            let skillsList = document.createElement("ul");
            volunteer.skills.forEach(function (skill) {
                let item = document.createElement("li");
                item.textContent = skill.name + " - " + skill.level;
                skillsList.appendChild(item);
            });
            details.appendChild(skillsList);
        }
    }
// Delete a skill from the currently selected volunteer
async function deleteSkill(skillId) {
    if (!currentVolunteerId || !skillId) {
        showMessage("Could not find volunteer or skill ID.");
        return;
    }

    try {
        let response = await fetch(
            apiURL + "/volunteers/" + currentVolunteerId + "/skills/" + skillId,
            { method: "DELETE" }
        );

        let result = await response.json();
        if (!response.ok) {
            throw new Error(result.error || "Could not delete skill");
        }

        showMessage("Skill deleted successfully!");
        await loadVolunteers();

    } catch (error) {
        console.log(error);
        showMessage("Error deleting skill.");
    }
}

// MAKE SURE THIS LINE IS HERE: This explicitly exposes the function globally to the browser
window.deleteSkill = deleteSkill;
   // 2. Update "My Info" tab dynamic lists (Skills, Training, Certificates)
    let skillList = document.getElementById("skill-list");
    if (skillList && volunteer.skills) {
        skillList.innerHTML = "";
        volunteer.skills.forEach(skill => {
            skillList.innerHTML += `
                <div class="col">
                    <div class="card">
                        <div class="card-body d-flex justify-content-between align-items-start">
                            <div>
                                <h3 class="h6">${skill.name}</h3>
                                <div class="small text-secondary">${skill.level} level</div>
                                <div class="small text-secondary">Added ${skill.date || ''}</div>
                            </div>
                            <div class="d-flex flex-column align-items-end gap-2">
                                <span class="badge text-bg-${skill.status === 'Approved' ? 'success' : 'warning'}">${skill.status || 'Pending'}</span>
                                <button class="btn btn-sm btn-outline-danger" onclick="deleteSkill('${skill._id}')">Delete</button>
                            </div>
                        </div>
                    </div>
                </div>`;
        });
    }

    let trainingList = document.getElementById("training-list");
    if (trainingList && volunteer.training) {
        trainingList.innerHTML = "";
        volunteer.training.forEach(t => {
            trainingList.innerHTML += `
                <li class="list-group-item d-flex justify-content-between">
                    ${t.name} 
                    <span class="badge text-bg-${t.completed ? 'success' : 'warning'}">${t.completed ? 'Complete' : 'In progress'}</span>
                    <span class="text-secondary">${t.date || ''}</span>
                </li>`;
        });
    }

    let certList = document.getElementById("certificate-list");
    if (certList && volunteer.certificates) {
        certList.innerHTML = "";
        volunteer.certificates.forEach(c => {
            certList.innerHTML += `
                <div class="col">
                    <div class="card card-body">
                        <h3 class="h6 mb-0">${c.name}</h3>
                        <small class="text-secondary">${c.type || 'PDF'} · Added ${c.date || ''}</small>
                    </div>
                </div>`;
        });
    }
}

// Add a skill
async function addSkill(event) {
    event.preventDefault();
    let form = document.getElementById("form-skill");

    if (!form.checkValidity()) {
        form.classList.add("was-validated");
        return;
    }

    if (!currentVolunteerId) {
        showMessage("Volunteer could not be found.");
        return;
    }

    let skillName = document.getElementById("skill-name").value;
    let skillLevel = document.getElementById("skill-level").value;
    let verificationInput = document.querySelector('input[name="verification"]:checked');

    if (!verificationInput) {
        showMessage("Please select a verification option.");
        return;
    }

    let skill = {
        name: skillName,
        level: skillLevel,
        verification: verificationInput.value,
        date: new Date().toISOString().split('T')[0]
    };

    try {
        let response = await fetch(
            apiURL + "/volunteers/" + currentVolunteerId + "/skills",
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(skill)
            }
        );

        let result = await response.json();
        if (!response.ok) {
            throw new Error(result.message || "Could not add skill");
        }

        showMessage("Skill added successfully!");
        form.reset();
        form.classList.remove("was-validated");

        await loadVolunteers();
        switchToMyInfoTab();

    } catch (error) {
        console.log(error);
        showMessage("Error adding skill.");
    }
}

// Add training record
async function addTraining(event) {
    event.preventDefault();
    let form = document.getElementById("form-training");

    if (!form.checkValidity()) {
        form.classList.add("was-validated");
        return;
    }

    if (!currentVolunteerId) {
        showMessage("Volunteer could not be found.");
        return;
    }

    let trainingName = document.getElementById("training-name").value;
    let trainingDate = document.getElementById("training-date").value || new Date().toISOString().split('T')[0];
    let notComplete = document.getElementById("training-not-complete").checked;

    let training = {
        name: trainingName,
        date: trainingDate,
        completed: !notComplete
    };

    try {
        let response = await fetch(
            apiURL + "/volunteers/" + currentVolunteerId + "/training",
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(training)
            }
        );

        let result = await response.json();
        if (!response.ok) {
            throw new Error(result.message || "Could not add training");
        }

        showMessage("Training added successfully!");
        form.reset();
        form.classList.remove("was-validated");

        await loadVolunteers();
        switchToMyInfoTab();

    } catch (error) {
        console.log(error);
        showMessage("Error adding training.");
    }
}

// Add a certificate
async function addCertificate(event) {
    event.preventDefault();
    let form = document.getElementById("form-certificate");

    if (!form.checkValidity()) {
        form.classList.add("was-validated");
        return;
    }

    if (!currentVolunteerId) {
        showMessage("Volunteer could not be found.");
        return;
    }

    let certificateName = document.getElementById("cert-name").value;
    let certificateTypeInput = document.querySelector('input[name="kind"]:checked');

    if (!certificateTypeInput) {
        showMessage("Please select a certificate type.");
        return;
    }

    let certificateType = certificateTypeInput.value;
    let file = form.querySelector('input[name="file"]').files[0];
    let url = form.querySelector('input[name="url"]').value;

    if (certificateType === "PDF" && !file) {
        showMessage("Please select a certificate file.");
        return;
    }

    if (certificateType === "Link" && !url) {
        showMessage("Please enter a certificate link.");
        return;
    }

    try {
        let formData = new FormData();
        formData.append("name", certificateName);
        formData.append("type", certificateType);
        formData.append("url", url);
        formData.append("date", new Date().toISOString().split('T')[0]);

        if (file) {
            formData.append("file", file);
        }

        let response = await fetch(
            apiURL + "/volunteers/" + currentVolunteerId + "/certificates",
            {
                method: "POST",
                body: formData
            }
        );

        let result = await response.json();
        if (!response.ok) {
            throw new Error(result.message || "Could not add certificate");
        }

        showMessage("Certificate added successfully!");
        form.reset();
        form.classList.remove("was-validated");

        await loadVolunteers();
        switchToMyInfoTab();

    } catch (error) {
        console.log(error);
        showMessage("Error adding certificate.");
    }
}

// Event Listeners for Forms
let skillForm = document.getElementById("form-skill");
if (skillForm) {
    skillForm.addEventListener("submit", addSkill);
}

let trainingForm = document.getElementById("form-training");
if (trainingForm) {
    trainingForm.addEventListener("submit", addTraining);
}

let certificateForm = document.getElementById("form-certificate");
if (certificateForm) {
    certificateForm.addEventListener("submit", addCertificate);
}

// Task selection and assignment event listeners
document.querySelectorAll("#task-list button").forEach(function (button) {
    button.addEventListener("click", function () {
        selectedTaskId = this.dataset.taskId || "";
        document.querySelectorAll("#task-list button").forEach(function (card) {
            card.classList.remove("text-bg-success");
        });
        this.classList.add("text-bg-success");
    });
});

let candidateList = document.getElementById("candidate-list");
if (candidateList) {
    candidateList.addEventListener("click", async function (event) {
        if (event.target.classList.contains("btn-success")) {
            if (!selectedTaskId) {
                showMessage("Please select a task first.");
                return;
            }

            let candidateRow = event.target.closest("li");
            if (!candidateRow) return;

            let volunteerNameElement = candidateRow.querySelector("strong");
            if (!volunteerNameElement) return;

            let volunteerName = volunteerNameElement.textContent;
            let replacementVolunteer = volunteers.find(
                volunteer => volunteer.name === volunteerName
            );

            if (!replacementVolunteer) return;

            await replaceVolunteer(selectedTaskId, replacementVolunteer._id);
        }
    });
}
// Task state and functions
let selectedTaskId = "101";
let tasks = [
    { id: "101", name: "Food Sorting", skill: "Food Prep", capacity: 2, assigned: ["2"] },
    { id: "102", name: "Volunteer Recruiting", skill: "Communication", capacity: 1, assigned: [] },
    { id: "103", name: "Data Entry", skill: "Data Entry", capacity: 1, assigned: [] }
];

function findTask(taskId) {
    return tasks.find(function(task) { return task.id === taskId; });
}

function displayTasks() {
    let taskList = document.getElementById("task-list");
    if (!taskList) return;
    taskList.innerHTML = "";
    tasks.forEach(function(task) {
        let column = document.createElement("div");
        column.className = "col";
        let button = document.createElement("button");
        button.type = "button";
        button.className = "card card-body text-start w-100";
        if (task.id === selectedTaskId) {
            button.classList.add("text-bg-success");
        }
        let heading = document.createElement("h3");
        heading.className = "h6";
        heading.textContent = task.name;
        let description = document.createElement("small");
        let openPlaces = task.capacity - task.assigned.length;
        description.textContent = task.skill + " · " + openPlaces + " of " + task.capacity + " places open";
        button.appendChild(heading);
        button.appendChild(description);
        button.addEventListener("click", function() {
            selectedTaskId = task.id;
            displayTasks();
            displayAssignedTasks();
            displayCandidates();
        });
        column.appendChild(button);
        taskList.appendChild(column);
    });
}

function displayAssignedTasks() {
    let assignedList = document.getElementById("assigned-list");
    if (!assignedList) return;
    assignedList.innerHTML = "";
    let task = findTask(selectedTaskId);
    if (!task) return;
    task.assigned.forEach(function(volunteerId) {
        let volunteer = volunteers.find(v => v._id === volunteerId || v.id === volunteerId);
        if (!volunteer) return;
        let item = document.createElement("li");
        item.className = "list-group-item d-flex justify-content-between align-items-center";
        let name = document.createElement("span");
        name.textContent = volunteer.name;
        let button = document.createElement("button");
        button.className = "btn btn-sm btn-outline-danger";
        button.textContent = "Unassign";
        button.addEventListener("click", function() {
            task.assigned = task.assigned.filter(id => id !== volunteerId);
            displayTasks();
            displayAssignedTasks();
            displayCandidates();
            showMessage("Volunteer unassigned!");
        });
        item.appendChild(name);
        item.appendChild(button);
        assignedList.appendChild(item);
    });
}

function displayCandidates() {
    let candidateList = document.getElementById("candidate-list");
    if (!candidateList) return;
    candidateList.innerHTML = "";
    let task = findTask(selectedTaskId);
    if (!task) return;
    let candidates = [];
    volunteers.forEach(function(volunteer) {
        if (task.assigned.includes(volunteer._id) || task.assigned.includes(volunteer.id)) return;
        let matchingSkill = volunteer.skills.find(skill => skill.name === task.skill);
        if (matchingSkill) {
            candidates.push({ volunteer: volunteer, skill: matchingSkill });
        }
    });
    candidates.forEach(function(candidate) {
        let item = document.createElement("li");
        item.className = "list-group-item d-flex justify-content-between align-items-center";
        let info = document.createElement("div");
        let name = document.createElement("strong");
        name.textContent = candidate.volunteer.name;
        let skillInfo = document.createElement("small");
        skillInfo.className = "text-secondary d-block";
        skillInfo.textContent = candidate.skill.name + " · " + candidate.skill.level;
        info.appendChild(name);
        info.appendChild(skillInfo);
        let button = document.createElement("button");
        button.className = "btn btn-success btn-sm";
        button.textContent = "Assign";
        button.addEventListener("click", function() {
            let vId = candidate.volunteer._id || candidate.volunteer.id;
            if (!task.assigned.includes(vId)) {
                task.assigned.push(vId);
                displayTasks();
                displayAssignedTasks();
                displayCandidates();
                showMessage("Volunteer assigned!");
            }
        });
        item.appendChild(info);
        item.appendChild(button);
        candidateList.appendChild(item);
    });
    if (candidates.length === 0) {
        let item = document.createElement("li");
        item.className = "list-group-item text-secondary";
        item.textContent = "No matching candidates found.";
        candidateList.appendChild(item);
    }
}
// Run loadVolunteers when the script loads
loadVolunteers();
