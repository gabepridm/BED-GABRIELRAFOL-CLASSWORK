const bookModel = require('../models/bookModel');

async function getAllBooks(req, res) {
    try {
        const result = await bookModel.getAllBooks(req.query.title);

        res.status(200).json(result);

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
}

async function getBookByIsbn(req, res) {
    try {
        const result = await bookModel.getBookByIsbn(req.params.isbn);

        if (result.length === 0) {
            return res.status(404).json({ error: 'Not found' });
        }

        res.status(200).json(result[0]);

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}

async function createBook(req, res) {
    const { isbn, title, yearPublish, publisherId, bookCat, authorId } = req.body;

    try {
        const result = await bookModel.createBook(
            isbn,
            title,
            yearPublish,
            publisherId,
            bookCat,
            authorId
        );

        res.status(201).json(result);

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}

module.exports = {getAllBooks, getBookByIsbn, createBook}