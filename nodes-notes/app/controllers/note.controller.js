const Note = require('../models/note.model.js');

// Create and Save a new Note
exports.create = (req, res) => {
    // Validate request
    if(!req.body.content) {
        return res.status(400).send({
            message: "Note content can not be empty"
        });
    }

    // Create a Note
    const note = new Note({
        title: req.body.title || "Untitled Note", 
        content: req.body.content,
        category: req.body.category || "General",
        tags: req.body.tags || []
    });

    // Save Note in the database
    note.save()
    .then(data => {
        res.send(data);
    }).catch(err => {
        res.status(500).send({
            message: err.message || "Some error occurred while creating the Note."
        });
    });
};

// Retrieve and return all notes from the database with search, filter, pagination, and sorting
exports.findAll = (req, res) => {
    const {
        q,          // search query
        category,   // filter by category
        tag,        // filter by tag
        page = 1,   // page number (default: 1)
        limit = 10, // number of records per page (default: 10)
        sortBy = 'createdAt',  // field to sort by (default: createdAt)
        sortOrder = 'desc'     // sort order (default: descending)
    } = req.query;

    // Build the query object
    let query = {};

    // Search in title and content (case-insensitive)
    if (q) {
        query.$or = [
            { title: { $regex: q, $options: 'i' } },
            { content: { $regex: q, $options: 'i' } }
        ];
    }

    // Filter by category
    if (category) {
        query.category = { $regex: category, $options: 'i' };
    }

    // Filter by tag
    if (tag) {
        query.tags = { $in: [new RegExp(tag, 'i')] };
    }

    // Calculate skip for pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    // Execute query with pagination and sorting
    Note.find(query)
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit))
        .then(notes => {
            // Get total count for pagination info
            Note.countDocuments(query).then(total => {
                res.send({
                    notes: notes,
                    pagination: {
                        total: total,
                        page: parseInt(page),
                        limit: parseInt(limit),
                        totalPages: Math.ceil(total / parseInt(limit))
                    }
                });
            });
        }).catch(err => {
            res.status(500).send({
                message: err.message || "Some error occurred while retrieving notes."
            });
        });
};

// Search notes using text index (more efficient for large datasets)
exports.search = (req, res) => {
    const { q } = req.query;

    if (!q) {
        return res.status(400).send({
            message: "Search query is required"
        });
    }

    Note.find(
        { $text: { $search: q } },
        { score: { $meta: "textScore" } }
    )
    .sort({ score: { $meta: "textScore" } })
    .then(notes => {
        res.send(notes);
    }).catch(err => {
        res.status(500).send({
            message: err.message || "Some error occurred while searching notes."
        });
    });
};

// Find notes by category
exports.findByCategory = (req, res) => {
    const category = req.params.category;

    Note.find({ category: { $regex: category, $options: 'i' } })
    .sort({ createdAt: -1 })
    .then(notes => {
        res.send(notes);
    }).catch(err => {
        res.status(500).send({
            message: err.message || "Some error occurred while retrieving notes."
        });
    });
};

// Find notes by tag
exports.findByTag = (req, res) => {
    const tag = req.params.tag;

    Note.find({ tags: { $in: [new RegExp(tag, 'i')] } })
    .sort({ createdAt: -1 })
    .then(notes => {
        res.send(notes);
    }).catch(err => {
        res.status(500).send({
            message: err.message || "Some error occurred while retrieving notes."
        });
    });
};

// Get all unique categories
exports.getCategories = (req, res) => {
    Note.distinct('category')
    .then(categories => {
        res.send(categories);
    }).catch(err => {
        res.status(500).send({
            message: err.message || "Some error occurred while retrieving categories."
        });
    });
};

// Get all unique tags
exports.getTags = (req, res) => {
    Note.aggregate([
        { $unwind: "$tags" },
        { $group: { _id: null, tags: { $addToSet: "$tags" } } },
        { $project: { _id: 0, tags: 1 } }
    ])
    .then(result => {
        res.send(result[0] ? result[0].tags : []);
    }).catch(err => {
        res.status(500).send({
            message: err.message || "Some error occurred while retrieving tags."
        });
    });
};

// Find a single note with a noteId
exports.findOne = (req, res) => {
    Note.findById(req.params.noteId)
    .then(note => {
        if(!note) {
            return res.status(404).send({
                message: "Note not found with id " + req.params.noteId
            });            
        }
        res.send(note);
    }).catch(err => {
        if(err.kind === 'ObjectId') {
            return res.status(404).send({
                message: "Note not found with id " + req.params.noteId
            });                
        }
        return res.status(500).send({
            message: "Error retrieving note with id " + req.params.noteId
        });
    });
};

// Update a note identified by the noteId in the request
exports.update = (req, res) => {
    // Validate Request
    if(!req.body.content) {
        return res.status(400).send({
            message: "Note content can not be empty"
        });
    }

    // Find note and update it with the request body
    Note.findByIdAndUpdate(req.params.noteId, {
        title: req.body.title || "Untitled Note",
        content: req.body.content,
        category: req.body.category || "General",
        tags: req.body.tags || []
    }, {new: true})
    .then(note => {
        if(!note) {
            return res.status(404).send({
                message: "Note not found with id " + req.params.noteId
            });
        }
        res.send(note);
    }).catch(err => {
        if(err.kind === 'ObjectId') {
            return res.status(404).send({
                message: "Note not found with id " + req.params.noteId
            });                
        }
        return res.status(500).send({
            message: "Error updating note with id " + req.params.noteId
        });
    });
};

// Delete a note with the specified noteId in the request
exports.delete = (req, res) => {
    Note.findByIdAndRemove(req.params.noteId)
    .then(note => {
        if(!note) {
            return res.status(404).send({
                message: "Note not found with id " + req.params.noteId
            });
        }
        res.send({message: "Note deleted successfully!"});
    }).catch(err => {
        if(err.kind === 'ObjectId' || err.name === 'NotFound') {
            return res.status(404).send({
                message: "Note not found with id " + req.params.noteId
            });                
        }
        return res.status(500).send({
            message: "Could not delete note with id " + req.params.noteId
        });
    });
};