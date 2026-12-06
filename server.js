// Packages that are required for the server to run
let express = require("express");
let mongoose = require("mongoose");
let cors = require("cors");
let multer = require("multer");
let path = require("path");

let app = express();
let PORT = process.env.PORT || 3000;

// Middleware for handling CORS, JSON parsing, URL-encoded data, and serving static files
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(__dirname));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.get("/", function (req, res) {
    res.sendFile(path.join(__dirname, "hungerlink-index.html"));
});

// multer is used to handle file uploads in Node.js applications. It allows you to easily manage file uploads from clients, including specifying storage locations and file naming conventions.
let storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, "uploads/");
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + "-" + file.originalname);
    }
});
let upload = multer({ storage: storage });

// mongodb connection 
mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/hungerlink-final", {    useNewUrlParser: true,
    useUnifiedTopology: true
}).then(function () {
    console.log("Connected to MongoDB successfully!");
    seedDatabase();
}).catch(function (err) {
    console.log("MongoDB connection error:", err);
});

// Database schemas are used to define the structure of documents within a MongoDB collection

let skillSchema = new mongoose.Schema({
    name: String,
    level: String,
    verification: String,
    status: { type: String, default: "Pending" },
    date: String
});

let trainingSchema = new mongoose.Schema({
    name: String,
    date: String,
    completed: Boolean
});

let certificateSchema = new mongoose.Schema({
    name: String,
    type: String,
    url: String,
    date: String
});

let volunteerSchema = new mongoose.Schema({
    name: { type: String, required: true },
    joined: { type: String, required: true },
    skills: [skillSchema],
    training: [trainingSchema],
    certificates: [certificateSchema]
});

let taskSchema = new mongoose.Schema({
    id: String,
    title: String,
    description: String,
    skill: String,
    capacity: Number,
    location: String,
    assigned: [String]
});

// Create Mongoose models
let Volunteer = mongoose.model("Volunteer", volunteerSchema);
let Task = mongoose.model("Task", taskSchema);

// Automatic database seeding is a process where initial data is added to the database when the application starts
async function seedDatabase() {
    try {
        let volunteerCount = await Volunteer.countDocuments();
        if (volunteerCount === 0) {
            await Volunteer.insertMany([
                {
                    name: "Alex Morgan",
                    joined: "Oct 2025",
                    skills: [
                        { name: "Food Safety", level: "Advanced", verification: "Verified", status: "Approved", date: "Nov 10" }
                    ],
                    training: [
                        { name: "Volunteer Orientation", date: "Nov 05", completed: true }
                    ],
                    certificates: [
                        { name: "Food Safety Certificate", type: "PDF", url: "", date: "Nov 10" }
                    ]
                },
                {
                    name: "Sam Rivera",
                    joined: "Jan 2026",
                    skills: [
                        { name: "Logistics", level: "Intermediate", verification: "Pending", status: "Pending", date: "Jan 12" }
                    ],
                    training: [
                        { name: "Safety Basics", date: "Jan 10", completed: true }
                    ],
                    certificates: []
                }
            ]);

            await Task.insertMany([
                {
                    id: "task-1",
                    title: "Community Food Distribution",
                    description: "Help distribute meal packages to local families.",
                    skill: "Food Safety",
                    capacity: 5,
                    location: "Downtown Community Center",
                    assigned: ["Alex Morgan"]
                }
            ]);

            console.log("Sample data added to database!");
        }
    } catch (err) {
        console.log("Error seeding database:", err);
    }
}

// API routes are endpoints that allow clients to interact with the server and perform operations such as retrieving data or submitting information

// Get all volunteers
app.get("/api/volunteers", async function (req, res) {
    try {
        let volunteers = await Volunteer.find();
        res.json(volunteers);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get all tasks
app.get("/api/tasks", async function (req, res) {
    try {
        let tasks = await Task.find();
        res.json(tasks);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Upload certificate endpoint
app.post("/api/upload-cert", upload.single("certificate"), async function (req, res) {
    try {
        res.json({ message: "File uploaded successfully!", filePath: req.file.path });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Add a skill to a volunteer
app.post("/api/volunteers/:id/skills", async function (req, res) {
    try {
        let volunteer = await Volunteer.findById(req.params.id);
        if (!volunteer) {
            return res.status(404).json({ error: "Volunteer not found" });
        }

        volunteer.skills.push({
            name: req.body.name,
            level: req.body.level,
            verification: req.body.verification || "Pending",
            status: "Pending",
            date: req.body.date || new Date().toISOString().split('T')[0]
        });

        await volunteer.save();
        res.json({ message: "Skill added successfully!", volunteer: volunteer });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Add training to a volunteer
app.post("/api/volunteers/:id/training", async function (req, res) {
    try {
        let volunteer = await Volunteer.findById(req.params.id);
        if (!volunteer) {
            return res.status(404).json({ error: "Volunteer not found" });
        }

        volunteer.training.push({
            name: req.body.name,
            date: req.body.date || new Date().toISOString().split('T')[0],
            completed: req.body.completed !== undefined ? req.body.completed : false
        });

        await volunteer.save();
        res.json({ message: "Training added successfully!", volunteer: volunteer });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Add a certificate to a volunteer
app.post("/api/volunteers/:id/certificates", async function (req, res) {
    try {
        let volunteer = await Volunteer.findById(req.params.id);
        if (!volunteer) {
            return res.status(404).json({ error: "Volunteer not found" });
        }

        volunteer.certificates.push({
            name: req.body.name,
            type: req.body.type || "PDF",
            url: req.body.url || "",
            date: req.body.date || new Date().toISOString().split('T')[0]
        });

        await volunteer.save();
        res.json({ message: "Certificate added successfully!", volunteer: volunteer });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// Delete a skill from a volunteer
app.delete("/api/volunteers/:id/skills/:skillId", async function (req, res) {
    try {
        let volunteer = await Volunteer.findById(req.params.id);
        if (!volunteer) {
            return res.status(404).json({ error: "Volunteer not found" });
        }

        // Remove the skill with the matching _id
        volunteer.skills.pull({ _id: req.params.skillId });
        await volunteer.save();

        res.json({ message: "Skill deleted successfully!", volunteer: volunteer });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Start the server and listen on the specified port
app.listen(PORT, function () {
    console.log("Server is running on http://localhost:3000");
});
