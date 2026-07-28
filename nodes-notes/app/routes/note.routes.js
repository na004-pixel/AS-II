module.exports = (app) => {
    const notes = require('../controllers/note.controller.js');

    // Create a new Note
    app.post('/notes', notes.create);

    // Retrieve all Notes (with optional search, filter, pagination, and sorting)
    // Query parameters: q, category, tag, page, limit, sortBy, sortOrder
    app.get('/notes', notes.findAll);

    // Search notes using text index
    app.get('/notes/search', notes.search);

    // Get all unique categories
    app.get('/notes/categories', notes.getCategories);

    // Get all unique tags
    app.get('/notes/tags', notes.getTags);

    // Get notes by category
    app.get('/notes/category/:category', notes.findByCategory);

    // Get notes by tag
    app.get('/notes/tag/:tag', notes.findByTag);

    // Retrieve a single Note with noteId
    app.get('/notes/:noteId', notes.findOne);

    // Update a Note with noteId
    app.put('/notes/:noteId', notes.update);

    // Delete a Note with noteId
    app.delete('/notes/:noteId', notes.delete);
}