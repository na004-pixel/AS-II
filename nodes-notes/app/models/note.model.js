const mongoose = require('mongoose');

const NoteSchema = mongoose.Schema({
    title: {
        type: String,
        default: "Untitled Note"
    },
    content: {
        type: String,
        required: true
    },
    category: {
        type: String,
        default: "General",
        trim: true
    },
    tags: [{
        type: String,
        trim: true
    }]
}, {
    timestamps: true
});

// Create text index for search functionality
NoteSchema.index({ title: 'text', content: 'text' });

// Create index for category and tags for faster filtering
NoteSchema.index({ category: 1 });
NoteSchema.index({ tags: 1 });
NoteSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Note', NoteSchema);