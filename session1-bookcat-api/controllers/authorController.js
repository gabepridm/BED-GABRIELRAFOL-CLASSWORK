const authorModel = require('../models/authorModel');

async function getAllAuthors(req, res) {
    try {
        const result = await authorModel.getAllAuthors();

        res.status(200).json(result);

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}

async function getAuthorById(req, res) {
    const authorID = parseInt(req.params.id);

    if (isNaN(authorID)) {
        return res.status(400).json({ error: 'Invalid id' });
    }

    try {
        const result = await authorModel.getAuthorById(authorID);

        if (result.length === 0) {
            return res.status(404).json({ error: 'Not found' });
        }

        res.status(200).json(result[0]);

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}

async function createAuthor(req, res) {
    try {
        const result = await authorModel.createAuthor(
            req.body.id,
            req.body.name
        );

        res.status(201).json(result);

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}

async function updateAuthor(req, res) {
    const authorID = parseInt(req.params.id);

    if (isNaN(authorID)) {
        return res.status(400).json({ error: 'Invalid id' });
    }

    try {
        const result = await authorModel.updateAuthor(
            authorID,
            req.body.name
        );

        if (result === 0) {
            return res.status(404).json({ error: 'Not found' });
        }

        res.status(200).json({ updated: true });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}

async function deleteAuthor(req, res) {
    const authorID = parseInt(req.params.id);

    if (isNaN(authorID)) {
        return res.status(400).json({ error: 'Invalid id' });
    }

    try {
        const result = await authorModel.deleteAuthor(authorID);

        if (result === 0) {
            return res.status(404).json({ error: 'Not found' });
        }

        res.status(204).send();

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}

module.exports = { getAllAuthors, getAuthorById, createAuthor, updateAuthor, deleteAuthor };