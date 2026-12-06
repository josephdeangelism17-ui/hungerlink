// These arrays act like a temporary database.
// Each volunteer has their own skills, training,
// certificates, and task assignments.

let volunteers = [
    {
        id: "1",
        name: "Alex Morgan",
        joined: "Oct 12",
        skills: [
            {
                name: "Food Prep",
                level: "Advanced",
                date: "2026-11-10",
                status: "Pending"
            },
            {
                name: "Graphic Design",
                level: "Intermediate",
                date: "2026-10-20",
                status: "Denied"
            },
            {
                name: "Volunteer Recruiting",
                level: "Intermediate",
                date: "2026-11-02",
                status: "Self-reported"
            },
            {
                name: "Data Entry",
                level: "Beginner",
                date: "2026-11-05",
                status: "Self-reported"
            }
        ],
        training: [
            {
                name: "Volunteer Orientation",
                date: "2026-11-30",
                completed: true
            },
            {
                name: "Food Safety Essentials",
                date: "",
                completed: false
            }
        ],
        certificates: [
            {
                name: "Food Safety",
                type: "PDF",
                date: "Nov 10"
            },
            {
                name: "First Aid",
                type: "PDF",
                date: "Nov 08"
            },
            {
                name: "Volunteer Orientation",
                type: "Link",
                date: "Nov 12"
            }
        ],
        tasks: []
    },

    {
        id: "2",
        name: "Sam Rivera",
        joined: "Sep 24",
        skills: [
            {
                name: "Food Prep",
                level: "Intermediate",
                date: "2026-11-10",
                status: "Verified"
            },
            {
                name: "Communication",
                level: "Advanced",
                date: "2026-10-15",
                status: "Verified"
            }
        ],
        training: [
            {
                name: "Food Safety Essentials",
                date: "2026-11-15",
                completed: true
            }
        ],
        certificates: [
            {
                name: "Food Safety",
                type: "PDF",
                date: "Nov 15"
            }
        ],
        tasks: ["101"]
    },

    {
        id: "3",
        name: "Jamie Chen",
        joined: "Nov 02",
        skills: [
            {
                name: "Food Prep",
                level: "Beginner",
                date: "2026-11-10",
                status: "Self-reported"
            },
            {
                name: "Data Entry",
                level: "Intermediate",
                date: "2026-11-05",
                status: "Verified"
            }
        ],
        training: [
            {
                name: "Volunteer Orientation",
                date: "2026-11-20",
                completed: true
            }
        ],
        certificates: [],
        tasks: []
    }
];

// Each task has an ID, name, required skill,
// and a list of volunteers assigned to it.

let tasks = [
    {
        id: "101",
        name: "Food Sorting",
        skill: "Food Prep",
        capacity: 2,
        assigned: ["2"]
    },
    {
        id: "102",
        name: "Volunteer Recruiting",
        skill: "Communication",
        capacity: 1,
        assigned: []
    },
    {
        id: "103",
        name: "Data Entry",
        skill: "Data Entry",
        capacity: 1,
        assigned: []
    }
];

// Alex Morgan is the volunteer selected when
// the website first opens.

let currentVolunteerId = "1";

// Food Sorting is selected when the website opens.
let selectedTaskId = "101";

// Find a volunteer using their ID.
function findVolunteer(volunteerId) {
    return volunteers.find(function(volunteer) {
        return volunteer.id === volunteerId;
    });
}


// Find a task using its ID.
function findTask(taskId) {
    return tasks.find(function(task) {
        return task.id === taskId;
    });
}


// Display a message using the Bootstrap toast.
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


// Return the correct Bootstrap badge style.
function getBadgeClass(status) {

    if (status === "Verified" || status === "Complete") {
        return "text-bg-success";
    }

    if (status === "Pending" || status === "In progress") {
        return "text-bg-warning";
    }

    if (status === "Denied") {
        return "text-bg-danger";
    }

    return "text-bg-secondary";
}

// Display all volunteers in the My Volunteers section.
function displayVolunteerDetails() {

    // Find the volunteer currently selected.
    let volunteer = findVolunteer(currentVolunteerId);

    // Stop if no volunteer is selected.
    if (!volunteer) {
        return;
    }

    // Find the profile section in the HTML.
    let details = document.getElementById("volunteer-details");

    if (details) {

        // Clear the previous volunteer's profile.
        details.innerHTML = "";

        // Display the volunteer's name.
        let heading = document.createElement("h4");
        heading.textContent = volunteer.name;

        details.appendChild(heading);

        // Display the volunteer's join date.
        let joined = document.createElement("p");
        joined.textContent = "Joined " + volunteer.joined;

        details.appendChild(joined);

        // Add a heading for the skills section.
        let skillsHeading = document.createElement("h5");
        skillsHeading.textContent = "Skills";

        details.appendChild(skillsHeading);

        // Create a list to display the skills.
        let skillsList = document.createElement("ul");
        skillsList.className = "list-group";

        // Check whether the volunteer has any skills.
        if (volunteer.skills.length === 0) {

            let emptyMessage = document.createElement("li");
            emptyMessage.className = "list-group-item";
            emptyMessage.textContent = "No skills added yet.";

            skillsList.appendChild(emptyMessage);

        } else {

            // Go through each skill belonging to the volunteer.
            volunteer.skills.forEach(function(skill) {

                let item = document.createElement("li");
                item.className =
                    "list-group-item d-flex justify-content-between align-items-center";

                // Display skill name and level.
                let skillInformation = document.createElement("div");

                let skillName = document.createElement("strong");
                skillName.textContent = skill.name;

                let skillLevel = document.createElement("small");
                skillLevel.className = "d-block text-secondary";
                skillLevel.textContent = skill.level;

                skillInformation.appendChild(skillName);
                skillInformation.appendChild(skillLevel);

                // Display the verification status.
                let badge = document.createElement("span");
                badge.className = "badge " + getBadgeClass(skill.status);
                badge.textContent = skill.status;

                item.appendChild(skillInformation);
                item.appendChild(badge);

                skillsList.appendChild(item);
            });
        }

        // Add the skills list to the volunteer profile.
        details.appendChild(skillsList);
    }

    // Update the other volunteer information sections.
    displaySkills(volunteer);
    displayTraining(volunteer);
    displayCertificates(volunteer);
    displayVerification();
}

// Display the selected volunteer's skills,
// training records, and certificates.

function displayVolunteerDetails() {

    let volunteer = findVolunteer(currentVolunteerId);

    if (!volunteer) {
        return;
    }

    // Display skills.
    displaySkills(volunteer);

    // Display training records.
    displayTraining(volunteer);

    // Display certificates.
    displayCertificates(volunteer);

    // Update the volunteer details section, if present.
    let details = document.getElementById("volunteer-details");

    if (details) {

        details.innerHTML = "";

        let heading = document.createElement("h5");
        heading.textContent = volunteer.name;

        details.appendChild(heading);

        let description = document.createElement("p");
        description.textContent = "Joined " + volunteer.joined;

        details.appendChild(description);
    }
}

// Show every skill belonging to the selected volunteer.

function displaySkills(volunteer) {

    let skillList = document.getElementById("skill-list");

    if (!skillList) {
        return;
    }

    skillList.innerHTML = "";

    volunteer.skills.forEach(function(skill) {

        let column = document.createElement("div");
        column.className = "col";

        let card = document.createElement("div");
        card.className = "card";

        let body = document.createElement("div");
        body.className = "card-body d-flex justify-content-between";

        let information = document.createElement("div");

        let heading = document.createElement("h3");
        heading.className = "h6";
        heading.textContent = skill.name;

        let level = document.createElement("div");
        level.className = "small text-secondary";
        level.textContent = skill.level + " level";

        let date = document.createElement("div");
        date.className = "small text-secondary";
        date.textContent = "Added " + skill.date;

        let badge = document.createElement("span");
        badge.className = "badge " + getBadgeClass(skill.status);
        badge.textContent = skill.status;

        information.appendChild(heading);
        information.appendChild(level);
        information.appendChild(date);

        body.appendChild(information);
        body.appendChild(badge);

        card.appendChild(body);
        column.appendChild(card);

        skillList.appendChild(column);
    });
}

// Display the training records of the selected volunteer.

function displayTraining(volunteer) {

    let trainingList = document.getElementById("training-list");

    if (!trainingList) {
        return;
    }

    trainingList.innerHTML = "";

    volunteer.training.forEach(function(training) {

        let item = document.createElement("li");

        item.className =
            "list-group-item d-flex justify-content-between";

        let name = document.createElement("span");
        name.textContent = training.name;

        let badge = document.createElement("span");

        if (training.completed) {
            badge.className = "badge text-bg-success";
            badge.textContent = "Complete";
        } else {
            badge.className = "badge text-bg-warning";
            badge.textContent = "In progress";
        }

        let date = document.createElement("span");
        date.className = "text-secondary";
        date.textContent = training.date;

        item.appendChild(name);
        item.appendChild(badge);
        item.appendChild(date);

        trainingList.appendChild(item);
    });
}

// Display the certificates belonging to the selected volunteer.

function displayCertificates(volunteer) {

    let certificateList = document.getElementById("certificate-list");

    if (!certificateList) {
        return;
    }

    certificateList.innerHTML = "";

    volunteer.certificates.forEach(function(certificate) {

        let column = document.createElement("div");
        column.className = "col";

        let card = document.createElement("div");
        card.className = "card card-body";

        let heading = document.createElement("h3");
        heading.className = "h6 mb-0";
        heading.textContent = certificate.name;

        let description = document.createElement("small");
        description.className = "text-secondary";

        description.textContent =
            certificate.type + " · Added " + certificate.date;

        card.appendChild(heading);
        card.appendChild(description);

        column.appendChild(card);

        certificateList.appendChild(column);
    });
}

// Display the selected volunteer's skills in the
// verification table and allow pending skills to
// be approved or denied.

function displayVerification() {

    let table = document.getElementById("verification-table");

    if (!table) {
        return;
    }

    let tbody = table.querySelector("tbody");

    if (!tbody) {
        return;
    }

    tbody.innerHTML = "";

    let volunteer = findVolunteer(currentVolunteerId);

    if (!volunteer) {
        return;
    }

    volunteer.skills.forEach(function(skill) {

        let row = document.createElement("tr");

        let nameCell = document.createElement("td");
        nameCell.textContent = skill.name;

        let levelCell = document.createElement("td");
        levelCell.textContent = skill.level;

        let dateCell = document.createElement("td");
        dateCell.textContent = skill.date;

        let statusCell = document.createElement("td");

        let badge = document.createElement("span");
        badge.className = "badge " + getBadgeClass(skill.status);
        badge.textContent = skill.status;

        statusCell.appendChild(badge);

        let actionCell = document.createElement("td");

        // Only pending skills can be approved or denied.
        if (skill.status === "Pending") {

            let approveButton = document.createElement("button");
            approveButton.className = "btn btn-sm btn-success";
            approveButton.textContent = "Approve";

            approveButton.addEventListener("click", function() {

                skill.status = "Verified";

                displayVerification();
                displaySkills(volunteer);

                showMessage("Skill approved!");
            });


            let denyButton = document.createElement("button");
            denyButton.className = "btn btn-sm btn-outline-danger";
            denyButton.textContent = "Deny";

            denyButton.addEventListener("click", function() {

                skill.status = "Denied";

                displayVerification();
                displaySkills(volunteer);

                showMessage("Skill denied.");
            });

            actionCell.appendChild(approveButton);
            actionCell.appendChild(document.createTextNode(" "));
            actionCell.appendChild(denyButton);

        } else if (skill.status === "Denied") {

            actionCell.textContent = "Needs supporting evidence";

        } else {

            actionCell.textContent = "No action needed";
        }

        row.appendChild(nameCell);
        row.appendChild(levelCell);
        row.appendChild(dateCell);
        row.appendChild(statusCell);
        row.appendChild(actionCell);

        tbody.appendChild(row);
    });
}

// Display the task cards and highlight the selected task.

function displayTasks() {

    let taskList = document.getElementById("task-list");

    if (!taskList) {
        return;
    }

    taskList.innerHTML = "";

    tasks.forEach(function(task) {

        let column = document.createElement("div");
        column.className = "col";

        let button = document.createElement("button");

        button.type = "button";
        button.className = "card card-body text-start w-100";

        // Highlight the selected task.
        if (task.id === selectedTaskId) {
            button.classList.add("text-bg-success");
        }

        let heading = document.createElement("h3");
        heading.className = "h6";
        heading.textContent = task.name;

        let description = document.createElement("small");

        let openPlaces = task.capacity - task.assigned.length;

        description.textContent =
            task.skill + " · " +
            openPlaces + " of " + task.capacity + " places open";

        button.appendChild(heading);
        button.appendChild(description);

        // Select a task when its card is clicked.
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

// Display volunteers assigned to the selected task.
// Each volunteer gets an Unassign button.

function displayAssignedTasks() {

    let assignedList = document.getElementById("assigned-list");

    if (!assignedList) {
        return;
    }

    assignedList.innerHTML = "";

    let task = findTask(selectedTaskId);

    if (!task) {
        return;
    }

    task.assigned.forEach(function(volunteerId) {

        let volunteer = findVolunteer(volunteerId);

        if (!volunteer) {
            return;
        }

        let item = document.createElement("li");

        item.className =
            "list-group-item d-flex justify-content-between align-items-center";

        let name = document.createElement("span");
        name.textContent = volunteer.name;

        let button = document.createElement("button");

        button.className = "btn btn-sm btn-outline-danger";
        button.textContent = "Unassign";

        // Remove the volunteer from this task.
        button.addEventListener("click", function() {

            unassignVolunteer(volunteer.id, task.id);
        });

        item.appendChild(name);
        item.appendChild(button);

        assignedList.appendChild(item);
    });
}

// Remove a volunteer from a task.
// This is a local test action, not a database request.

function unassignVolunteer(volunteerId, taskId) {

    let task = findTask(taskId);

    if (!task) {
        return;
    }

    // Remove the volunteer ID from the task's assigned list.
    task.assigned = task.assigned.filter(function(id) {
        return id !== volunteerId;
    });

    // Update the task and assigned volunteer displays.
    displayTasks();
    displayAssignedTasks();
    displayCandidates();

    showMessage("Volunteer unassigned!");
}

// Display the candidates for the selected task.
// Candidates are ranked by their skill level and verification.

function displayCandidates() {

    let candidateList = document.getElementById("candidate-list");

    if (!candidateList) {
        return;
    }

    candidateList.innerHTML = "";

    let task = findTask(selectedTaskId);

    if (!task) {
        return;
    }

    let candidates = [];

    // Check each volunteer to see if they have the required skill.
    volunteers.forEach(function(volunteer) {

        // Do not display volunteers already assigned to this task.
        if (task.assigned.includes(volunteer.id)) {
            return;
        }

        let matchingSkill = volunteer.skills.find(function(skill) {
            return skill.name === task.skill;
        });

        // Only volunteers with the required skill are candidates.
        if (matchingSkill) {

            let score = 0;
            let reason = "";

            // Give points based on skill level.
            if (matchingSkill.level === "Advanced") {
                score += 6;
                reason = "advanced level (+6)";
            } else if (matchingSkill.level === "Intermediate") {
                score += 4;
                reason = "intermediate level (+4)";
            } else {
                score += 2;
                reason = "beginner level (+2)";
            }

            // Give additional points for verification.
            if (matchingSkill.status === "Verified") {
                score += 2;
                reason += ", verified (+2)";
            } else if (matchingSkill.status === "Pending") {
                score += 1;
                reason += ", verification pending (+1)";
            } else {
                reason += ", self-reported (+0)";
            }

            candidates.push({
                volunteer: volunteer,
                skill: matchingSkill,
                score: score,
                reason: reason
            });
        }
    });


    // Sort candidates from highest score to lowest score.
    candidates.sort(function(a, b) {
        return b.score - a.score;
    });


    // Create a list item for each candidate.
    candidates.forEach(function(candidate) {

        let item = document.createElement("li");

        item.className =
            "list-group-item d-flex justify-content-between align-items-center";

        let information = document.createElement("div");

        let name = document.createElement("strong");
        name.textContent = candidate.volunteer.name;

        let skill = document.createElement("small");
        skill.className = "text-secondary d-block";

        skill.textContent =
            candidate.skill.name + " · " + candidate.skill.level;

        let reason = document.createElement("small");
        reason.className = "text-secondary d-block";

        reason.textContent = "Why: " + candidate.reason;

        information.appendChild(name);
        information.appendChild(skill);
        information.appendChild(reason);


        let badge = document.createElement("span");
        badge.className =
            "badge " + getBadgeClass(candidate.skill.status);

        badge.textContent = candidate.skill.status;


        let button = document.createElement("button");
        button.className = "btn btn-success";
        button.textContent = "Assign";

        // Assign this volunteer to the selected task.
        button.addEventListener("click", function() {

            assignVolunteer(candidate.volunteer.id, task.id);
        });


        item.appendChild(information);
        item.appendChild(badge);
        item.appendChild(button);

        candidateList.appendChild(item);
    });

    // Show a message if no candidates are available.
    if (candidates.length === 0) {

        let item = document.createElement("li");
        item.className = "list-group-item text-secondary";
        item.textContent = "No matching candidates found.";

        candidateList.appendChild(item);
    }
}

// Add a volunteer to the selected task.

function assignVolunteer(volunteerId, taskId) {

    let task = findTask(taskId);

    if (!task) {
        return;
    }

    // Check whether the task has available places.
    if (task.assigned.length >= task.capacity) {
        showMessage("This task is already full.");
        return;
    }

    // Check whether the volunteer is already assigned.
    if (task.assigned.includes(volunteerId)) {
        showMessage("This volunteer is already assigned.");
        return;
    }

    // Add the volunteer to the task.
    task.assigned.push(volunteerId);

    // Refresh the task and candidate sections.
    displayTasks();
    displayAssignedTasks();
    displayCandidates();

    showMessage("Volunteer assigned successfully!");
}

// The End Assignment button removes the current volunteer
// from their selected task.

let endAssignmentButton = document.getElementById("end-assignment");

if (endAssignmentButton) {

    endAssignmentButton.addEventListener("click", function() {

        let task = findTask(selectedTaskId);

        if (!task || !currentVolunteerId) {
            showMessage("Please select a volunteer and task.");
            return;
        }

        if (!task.assigned.includes(currentVolunteerId)) {
            showMessage("This volunteer is not assigned to this task.");
            return;
        }

        unassignVolunteer(currentVolunteerId, selectedTaskId);
    });
}

// Connect the Add Skill form to the volunteer data.

let skillForm = document.getElementById("form-skill");

if (skillForm) {

    skillForm.addEventListener("submit", function(event) {

        event.preventDefault();

        let volunteer = findVolunteer(currentVolunteerId);

        if (!volunteer) {
            showMessage("Please select a volunteer.");
            return;
        }

        if (!skillForm.checkValidity()) {
            skillForm.classList.add("was-validated");
            return;
        }

        let skillName = document.getElementById("skill-name").value;
        let skillLevel = document.getElementById("skill-level").value;

        let verification = document.querySelector(
            'input[name="verification"]:checked'
        );

        if (!verification) {
            showMessage("Please select a verification option.");
            return;
        }

        // Add the new skill to the selected volunteer.
        volunteer.skills.push({
            name: skillName,
            level: skillLevel,
            date: new Date().toISOString().slice(0, 10),
            status: verification.value
        });

        skillForm.reset();
        skillForm.classList.remove("was-validated");

        displayVolunteers();
        displayVolunteerDetails();
        displayVerification();

        showMessage("Skill added successfully!");
    });
}

// Connect the Add Training form to the volunteer data.

let trainingForm = document.getElementById("form-training");

if (trainingForm) {

    trainingForm.addEventListener("submit", function(event) {

        event.preventDefault();

        let volunteer = findVolunteer(currentVolunteerId);

        if (!volunteer) {
            showMessage("Please select a volunteer.");
            return;
        }

        if (!trainingForm.checkValidity()) {
            trainingForm.classList.add("was-validated");
            return;
        }

        let trainingName =
            document.getElementById("training-name").value;

        let trainingDate =
            document.getElementById("training-date").value;

        let notComplete =
            document.getElementById("training-not-complete").checked;

        // Add the new training record.
        volunteer.training.push({
            name: trainingName,
            date: trainingDate,
            completed: !notComplete
        });

        trainingForm.reset();
        trainingForm.classList.remove("was-validated");

        displayVolunteerDetails();

        showMessage("Training added successfully!");
    });
}

// Connect the Add Certificate form to the volunteer data.
// This test stores the file name, not the actual PDF file.

let certificateForm = document.getElementById("form-certificate");

if (certificateForm) {

    certificateForm.addEventListener("submit", function(event) {

        event.preventDefault();

        let volunteer = findVolunteer(currentVolunteerId);

        if (!volunteer) {
            showMessage("Please select a volunteer.");
            return;
        }

        if (!certificateForm.checkValidity()) {
            certificateForm.classList.add("was-validated");
            return;
        }

        let certificateName =
            document.getElementById("cert-name").value;

        let certificateTypeInput = document.querySelector(
            'input[name="kind"]:checked'
        );

        if (!certificateTypeInput) {
            showMessage("Please select a certificate type.");
            return;
        }

        let certificateType = certificateTypeInput.value;

        let file = certificateForm.querySelector(
            'input[name="file"]'
        ).files[0];

        let url = certificateForm.querySelector(
            'input[name="url"]'
        ).value;

        // Check that the selected certificate option has its information.
        if (certificateType === "PDF" && !file) {
            showMessage("Please select a PDF file.");
            return;
        }

        if (certificateType === "Link" && !url) {
            showMessage("Please enter a certificate link.");
            return;
        }

        // Store the certificate information.
        // For a PDF, this stores its filename only.
        volunteer.certificates.push({
            name: certificateName,
            type: certificateType,
            date: new Date().toLocaleDateString("en-US", {
                month: "short",
                day: "2-digit"
            })
        });

        certificateForm.reset();
        certificateForm.classList.remove("was-validated");

        displayVolunteerDetails();

        showMessage("Certificate added successfully!");
    });
}

// Display the sample information when the page opens.

function startHungerLink() {

    displayVolunteers();

    displayVolunteerDetails();

    displayVerification();

    displayTasks();

    displayAssignedTasks();

    displayCandidates();
}


// Run the application after the HTML has loaded.
startHungerLink();